import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'OK',
      service: 'unihelp-backend',
      timestamp: new Date().toISOString(),
    };
  }
}