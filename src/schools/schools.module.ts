import { Module } from '@nestjs/common';
import { SchoolsController } from './schools.controller';
import { SchoolsService } from './schools.service';
import { RolesGuard } from './roles.guard';

@Module({
  controllers: [SchoolsController],
  providers: [SchoolsService, RolesGuard],
})
export class SchoolsModule {}
