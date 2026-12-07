import type { CodePilotApi } from '@shared/types';

declare global {
  interface Window {
    codepilot?: CodePilotApi;
  }
}

export {};
