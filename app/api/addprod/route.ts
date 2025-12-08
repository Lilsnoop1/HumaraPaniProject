// app/api/products/bulk/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import {prisma} from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  // if (!session) {
  //   return NextResponse.json(
  //     { error: "Unauthorized" },
  //     { status: 401 }
  //   );
  // }

  try {
    const body = await req.json();

    if (!Array.isArray(body)) {
      return NextResponse.json(
        { error: "Expected an array of products" },
        { status: 400 }
      );
    }

    const validItems = body.map((item) => ({
      name: item.name,
      company: item.company,
      category: item.category,
      price: item.price,
      originalPrice: item.originalPrice ?? null,
      image: item.image,
      description: item.description ?? null,
      companyImage: item.companyImage,
      capacity: item.capacity ?? null,
      vehicleType: item.vehicleType ?? 'TANKER_TRUCK',
      driverName: item.driverName ?? null,
      driverPhone: item.driverPhone ?? null,
      operationalStatus: item.operationalStatus ?? 'AVAILABLE',
      ownerId: item.ownerId ?? null, // Allow setting owner for bulk imports
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    const result = await prisma.product.createMany({
      data: validItems,
      skipDuplicates: true, // avoids crashing if same product added again
    });

    return NextResponse.json(
      { message: "Products added", count: result.count },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to insert products", details: `${err}` },
      { status: 500 }
    );
  }
}
