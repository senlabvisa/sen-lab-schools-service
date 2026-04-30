import { Test } from '@nestjs/testing';
import { SchoolsController } from './schools.controller';
import { SchoolsService } from './schools.service';

describe('SchoolsController', () => {
  let controller: SchoolsController;
  const svcMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      controllers: [SchoolsController],
      providers: [{ provide: SchoolsService, useValue: svcMock }],
    }).compile();
    controller = module.get(SchoolsController);
  });

  it('GET /schools/health returns ok', () => {
    expect(controller.health()).toEqual({ status: 'ok', service: 'schools-service' });
  });

  it('GET /schools delegates to findAll', async () => {
    svcMock.findAll.mockResolvedValueOnce([]);
    const res = await controller.findAll();
    expect(res).toEqual([]);
    expect(svcMock.findAll).toHaveBeenCalled();
  });

  it('POST /schools delegates to create', async () => {
    svcMock.create.mockResolvedValueOnce({ id: 's1', name: 'A', region: 'Dakar' });
    const res = await controller.create({ name: 'A', region: 'Dakar' });
    expect(svcMock.create).toHaveBeenCalledWith({ name: 'A', region: 'Dakar' });
    expect(res.id).toBe('s1');
  });

  it('GET /schools/:id delegates to findById', async () => {
    svcMock.findById.mockResolvedValueOnce({ id: 's1' });
    const res = await controller.findOne('s1');
    expect(svcMock.findById).toHaveBeenCalledWith('s1');
    expect(res.id).toBe('s1');
  });

  it('PATCH /schools/:id delegates to update', async () => {
    svcMock.update.mockResolvedValueOnce({ id: 's1', name: 'New' });
    const res = await controller.update('s1', { name: 'New' });
    expect(svcMock.update).toHaveBeenCalledWith('s1', { name: 'New' });
    expect(res.name).toBe('New');
  });

  it('DELETE /schools/:id delegates to remove', async () => {
    svcMock.remove.mockResolvedValueOnce(undefined);
    await controller.remove('s1');
    expect(svcMock.remove).toHaveBeenCalledWith('s1');
  });
});
