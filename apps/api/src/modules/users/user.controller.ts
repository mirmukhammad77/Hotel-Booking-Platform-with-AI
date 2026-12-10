import {Controller, Get, Post, Body, Patch, Param, Delete, UseGuards} from '@nestjs/common';
import {UserService} from './user.service.ts';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
}