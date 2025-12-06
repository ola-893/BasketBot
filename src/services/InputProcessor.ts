// Input Processor - handles OCR, manual entry, and API data parsing
import type { IInputProcessor } from './interfaces';
import type { InventoryItem, ManualItemInput, ValidationResult } from '@/types';

export class InputProcessor implements IInputProcessor {
  async processReceipt(imageData: Blob): Promise<InventoryItem[]> {
    // Implementation will be added in task 6
    throw new Error('Not implemented');
  }

  async processManualEntry(itemData: ManualItemInput): Promise<InventoryItem> {
    // Implementation will be added in task 6
    throw new Error('Not implemented');
  }

  async processSmartApplianceData(apiData: unknown): Promise<InventoryItem[]> {
    // Implementation will be added in task 6
    throw new Error('Not implemented');
  }

  validateItem(item: Partial<InventoryItem>): ValidationResult {
    // Implementation will be added in task 6
    throw new Error('Not implemented');
  }
}
