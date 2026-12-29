import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { services, serviceCategories, users } from '@/lib/schema';
import { eq, asc } from 'drizzle-orm';
import { auth } from '@/lib/auth';

async function checkAdmin() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [u] = await db.select({ role: users.role }).from(users).where(eq(users.id, session.user.id)).limit(1);
  return u?.role === 'admin' ? session : null;
}

export async function GET(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('category');
    const q = db
      .select({
        id: services.id,
        categoryId: services.categoryId,
        categoryName: serviceCategories.name,
        name: services.name,
        slug: services.slug,
        description: services.description,
        price: services.price,
        durationMinutes: services.durationMinutes,
        imageUrl: services.imageUrl,
        isActive: services.isActive,
        isPopular: services.isPopular,
        tags: services.tags,
        sortOrder: services.sortOrder,
        createdAt: services.createdAt,
      })
      .from(services)
      .leftJoin(serviceCategories, eq(services.categoryId, serviceCategories.id));
    const data = await (categoryId
      ? q.where(eq(services.categoryId, categoryId)).orderBy(asc(services.sortOrder))
      : q.orderBy(asc(services.sortOrder)));
    const parsed = data.map(s => ({ ...s, tags: s.tags ? JSON.parse(s.tags) : [] }));
    return NextResponse.json(parsed);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await checkAdmin();
    if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json();
    const id = crypto.randomUUID();
    await db.insert(services).values({
      id,
      categoryId: body.categoryId,
      name: body.name,
      slug: body.name.toLowerCase().replace(/\s+/g, '-'),
      description: body.description,
      price: body.price,
      durationMinutes: body.durationMinutes,
      imageUrl: body.imageUrl,
      isActive: body.isActive ?? true,
      isPopular: body.isPopular ?? false,
      tags: body.tags ? JSON.stringify(body.tags) : null,
      sortOrder: body.sortOrder ?? 0,
    });
    return NextResponse.json({ id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
