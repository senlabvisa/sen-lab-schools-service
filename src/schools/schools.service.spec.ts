import { Test } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { SchoolsService } from './schools.service';
import { PrismaService } from '../prisma/prisma.service';

describe('SchoolsService', () => {
  let service: SchoolsService;
  const prismaMock = {
    school: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [SchoolsService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();
    service = module.get(SchoolsService);
  });

  const row = (over: Partial<Record<string, unknown>> = {}) => ({
    id: 's1',
    name: 'Lycée Limamou Laye',
    region: 'Dakar',
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    ...over,
  });

  describe('create', () => {
    it('creates a school and returns the DTO', async () => {
      prismaMock.school.create.mockResolvedValueOnce(row());
      const dto = await service.create({ name: 'Lycée Limamou Laye', region: 'Dakar' });
      expect(prismaMock.school.create).toHaveBeenCalledWith({
        data: { name: 'Lycée Limamou Laye', region: 'Dakar' },
      });
      expect(dto).toEqual({
        id: 's1',
        name: 'Lycée Limamou Laye',
        region: 'Dakar',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      });
    });

    it('throws ConflictException when (name, region) already exists', async () => {
      const prismaErr = Object.assign(new Error('unique'), { code: 'P2002' });
      prismaMock.school.create.mockRejectedValueOnce(prismaErr);
      await expect(
        service.create({ name: 'Lycée Limamou Laye', region: 'Dakar' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('findAll', () => {
    it('returns all schools as DTOs sorted by name asc', async () => {
      prismaMock.school.findMany.mockResolvedValueOnce([row(), row({ id: 's2', name: 'Lycée Blaise Diagne' })]);
      const list = await service.findAll();
      expect(prismaMock.school.findMany).toHaveBeenCalledWith({ orderBy: { name: 'asc' } });
      expect(list).toHaveLength(2);
      expect(list[0].id).toBe('s1');
    });
  });

  describe('findById', () => {
    it('returns the school when found', async () => {
      prismaMock.school.findUnique.mockResolvedValueOnce(row());
      const dto = await service.findById('s1');
      expect(dto.id).toBe('s1');
    });

    it('throws NotFoundException when missing', async () => {
      prismaMock.school.findUnique.mockResolvedValueOnce(null);
      await expect(service.findById('nope')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates and returns the DTO', async () => {
      prismaMock.school.update.mockResolvedValueOnce(row({ name: 'Nouveau Nom' }));
      const dto = await service.update('s1', { name: 'Nouveau Nom' });
      expect(prismaMock.school.update).toHaveBeenCalledWith({
        where: { id: 's1' },
        data: { name: 'Nouveau Nom' },
      });
      expect(dto.name).toBe('Nouveau Nom');
    });

    it('throws NotFoundException when id missing (P2025)', async () => {
      const prismaErr = Object.assign(new Error('missing'), { code: 'P2025' });
      prismaMock.school.update.mockRejectedValueOnce(prismaErr);
      await expect(service.update('ghost', { name: 'x' })).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes and returns void', async () => {
      prismaMock.school.delete.mockResolvedValueOnce(row());
      await expect(service.remove('s1')).resolves.toBeUndefined();
      expect(prismaMock.school.delete).toHaveBeenCalledWith({ where: { id: 's1' } });
    });

    it('throws NotFoundException when id missing (P2025)', async () => {
      const prismaErr = Object.assign(new Error('missing'), { code: 'P2025' });
      prismaMock.school.delete.mockRejectedValueOnce(prismaErr);
      await expect(service.remove('ghost')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
