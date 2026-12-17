import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    // Sengaja tidak await $connect() agar startup di Vercel tidak blocking/timeout.
    // Prisma akan terhubung otomatis saat query pertama dijalankan.
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
