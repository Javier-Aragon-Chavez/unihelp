import { IsUUID } from 'class-validator';

export class AssignIncidentDto {
  @IsUUID()
  assigneeId: string;
}
