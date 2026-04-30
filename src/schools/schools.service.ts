import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { CreateSchoolDto, SchoolDto } from '@senlabvisa/shared-types';
import { PrismaService } from '../prisma/prisma.service';

type SchoolRow = {
  id: string;
  name: string;
  region: string;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class SchoolsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateSchoolDto): Promise<SchoolDto> {
    try {
      const row = await this.prisma.school.create({
        data: { name: input.name, region: input.region },
      });
      return this.toDto(row);
    } catch (err) {
      if ((err as { code?: string }).code === 'P2002') {
        throw new ConflictException('School already exists for this (name, region)');
      }
      throw err;
    }
  }

  async findAll(): Promise<SchoolDto[]> {
    const rows = await this.prisma.school.findMany({ orderBy: { name: 'asc' } });
    return rows.map((r) => this.toDto(r));
  }

  async findById(id: string): Promise<SchoolDto> {
    const row = await this.prisma.school.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('School not found');
    return this.toDto(row);
  }

  async update(id: string, input: Partial<CreateSchoolDto>): Promise<SchoolDto> {
    try {
      const row = await this.prisma.school.update({ where: { id }, data: input });
      return this.toDto(row);
    } catch (err) {
      if ((err as { code?: string }).code === 'P2025') {
        throw new NotFoundException('School not found');
      }
      throw err;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.school.delete({ where: { id } });
    } catch (err) {
      if ((err as { code?: string }).code === 'P2025') {
        throw new NotFoundException('School not found');
      }
      throw err;
    }
  }

  private toDto(r: SchoolRow): SchoolDto {
    return {
      id: r.id,
      name: r.name,
      region: r.region,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }
}
