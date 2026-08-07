import prisma from '../../config/db';
import { CreateCustomerDto, UpdateCustomerDto } from './customer.dto';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination';

export class CustomerService {
  async getAll(query: any) {
    const { page, limit, skip } = parsePagination(query);
    const { search, status, customerType } = query;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
        { businessName: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status) {
      where.status = status;
    }

    if (customerType) {
      where.customerType = customerType;
    }

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { followUpNotes: true, challans: true } },
        },
      }),
      prisma.customer.count({ where }),
    ]);

    return {
      data: customers,
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        followUpNotes: {
          orderBy: { createdAt: 'desc' },
          include: {
            createdBy: { select: { id: true, name: true, role: true } },
          },
        },
        challans: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          select: {
            id: true,
            challanNumber: true,
            totalQuantity: true,
            status: true,
            createdAt: true,
          },
        },
        _count: { select: { followUpNotes: true, challans: true } },
      },
    });

    if (!customer) {
      throw { statusCode: 404, message: 'Customer not found' };
    }

    return customer;
  }

  async create(data: CreateCustomerDto) {
    const customer = await prisma.customer.create({
      data: {
        ...data,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : null,
      },
    });

    return customer;
  }

  async update(id: string, data: UpdateCustomerDto) {
    const existing = await prisma.customer.findUnique({ where: { id } });

    if (!existing) {
      throw { statusCode: 404, message: 'Customer not found' };
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        ...data,
        followUpDate: data.followUpDate ? new Date(data.followUpDate) : data.followUpDate === null ? null : undefined,
      },
    });

    return customer;
  }

  async addNote(customerId: string, note: string, createdById: string) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });

    if (!customer) {
      throw { statusCode: 404, message: 'Customer not found' };
    }

    const followUpNote = await prisma.followUpNote.create({
      data: {
        note,
        customerId,
        createdById,
      },
      include: {
        createdBy: { select: { id: true, name: true, role: true } },
      },
    });

    return followUpNote;
  }
}

export const customerService = new CustomerService();
