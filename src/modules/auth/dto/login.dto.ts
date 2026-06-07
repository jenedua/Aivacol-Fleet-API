import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'aivacol@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Aivacol@2026!Fleet' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
