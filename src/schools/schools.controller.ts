import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { SchoolDto } from '@senlabvisa/shared-types';
import { SchoolsService } from './schools.service';
import { CreateSchoolInput, UpdateSchoolInput } from './dto';
import { Roles, RolesGuard } from './roles.guard';

@Controller('schools')
export class SchoolsController {
  constructor(private readonly svc: SchoolsService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'schools-service' };
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  findAll(): Promise<SchoolDto[]> {
    return this.svc.findAll();
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  findOne(@Param('id', new ParseUUIDPipe()) id: string): Promise<SchoolDto> {
    return this.svc.findById(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  create(@Body() input: CreateSchoolInput): Promise<SchoolDto> {
    return this.svc.create(input);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() input: UpdateSchoolInput,
  ): Promise<SchoolDto> {
    return this.svc.update(id, input);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('admin')
  @HttpCode(204)
  remove(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    return this.svc.remove(id);
  }
}
