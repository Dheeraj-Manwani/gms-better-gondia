import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/db";
import { mapDbComplaintToUi, Mapper } from "@/lib/server/mappers";
import { getServerSession } from "next-auth";
import { authOptions, ExtendedSession } from "@/lib/auth";
import { isDepartmentRole, getDepartmentFromRole } from "@/lib/utils";
import { Role } from "@prisma/client";
import { prepareComplaintsForExport } from "@/lib/export-to-excel";
import * as XLSX from "xlsx";

/**
 * GET /api/complaints/export
 * Fetches ALL complaints (no pagination), builds Excel on the server, returns file buffer.
 * Accepts same query params as GET /api/complaints for filtering (search, status, department, etc.).
 */
export async function GET(request: NextRequest) {
  try {
    const session = (await getServerSession(
      authOptions
    )) as ExtendedSession | null;

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);

    // Filtering parameters (same as complaints list)
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const statuses = searchParams.get("statuses") || "";
    const department = searchParams.get("department") || "";
    const tehsil = searchParams.get("tehsil") || "";
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");

    // Sorting parameters
    const sortBy = searchParams.get("sortBy") || "id";
    const sortOrderParam = searchParams.get("sortOrder") || "desc";
    const sortOrder =
      sortOrderParam === "asc" || sortOrderParam === "ascending"
        ? "asc"
        : "desc";

    const where: any = {};

    if (search) {
      const searchConditions: any[] = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
        { subcategory: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
      ];
      const searchAsNumber = parseInt(search);
      if (!isNaN(searchAsNumber)) searchConditions.push({ id: searchAsNumber });
      const bgIdMatch = search.match(/^BG-(\d+)$/i);
      if (bgIdMatch) {
        const numericId = parseInt(bgIdMatch[1]);
        if (!isNaN(numericId)) searchConditions.push({ id: numericId });
      }
      const legacyMatch = search.match(/^BG-\d{6}-(\d+)$/i);
      if (legacyMatch) {
        const numericId = parseInt(legacyMatch[1]);
        if (!isNaN(numericId)) searchConditions.push({ id: numericId });
      }
      where.OR = searchConditions;
    }

    if (statuses) {
      const list = statuses
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => Mapper.statusToDB[s as keyof typeof Mapper.statusToDB])
        .filter(Boolean);
      if (list.length > 0) where.status = { in: list };
    } else if (status && status !== "all") {
      const dbStatus =
        Mapper.statusToDB[status as keyof typeof Mapper.statusToDB];
      if (dbStatus) where.status = dbStatus;
    }

    const userRole = (session?.user as any)?.role as Role | undefined;
    if (userRole && isDepartmentRole(userRole)) {
      const roleDepartment = getDepartmentFromRole(userRole);
      if (roleDepartment) where.department = roleDepartment as any;
    } else if (department && department !== "all") {
      const dbDept = Mapper.deptToDB(department as any);
      if (dbDept) where.department = dbDept;
    }

    if (tehsil && tehsil !== "all") {
      where.location = { contains: tehsil, mode: "insensitive" };
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) where.createdAt.gte = new Date(dateFrom);
      if (dateTo) where.createdAt.lte = new Date(dateTo);
    }

    const orderBy: any = {};
    if (sortBy === "attention") orderBy.updatedAt = sortOrder;
    else if (sortBy === "date" || sortBy === "createdAt")
      orderBy.createdAt = sortOrder;
    else if (sortBy === "last_updated" || sortBy === "updatedAt")
      orderBy.updatedAt = sortOrder;
    else if (sortBy === "title") orderBy.title = sortOrder;
    else if (sortBy === "status") orderBy.status = sortOrder;
    else if (sortBy === "id") orderBy.id = sortOrder;
    else if (sortBy === "category") orderBy.category = sortOrder;
    else if (sortBy === "subcategory") orderBy.subcategory = sortOrder;
    else if (sortBy === "department") orderBy.department = sortOrder;
    else if (sortBy === "location") orderBy.location = sortOrder;
    else orderBy.id = "desc";

    // Fetch ALL complaints (no pagination)
    const complaints = await prisma.complaint.findMany({
      where: { ...where, phase: "COMPLETED" },
      orderBy,
      include: {
        user: { select: { name: true, mobile: true } },
        history: { orderBy: { createdAt: "desc" } },
        remarks: {
          orderBy: { createdAt: "desc" },
          include: { user: true },
        },
      },
    });

    const uiComplaints = complaints.map(mapDbComplaintToUi);
    const exportData = prepareComplaintsForExport(uiComplaints);

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Complaints");

    if (exportData.length > 0) {
      const colWidths = Object.keys(exportData[0]).map((key) => ({
        wch: Math.max(key.length, 20),
      }));
      ws["!cols"] = colWidths;
    }

    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    const filename = `complaints_export_${new Date().toISOString().split("T")[0]}.xlsx`;

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Error exporting complaints to Excel:", error);
    return NextResponse.json(
      { error: "Failed to export complaints" },
      { status: 500 }
    );
  }
}
