import { HttpException, Injectable } from '@nestjs/common';
import {
  CreateStoDto,
  UpdateStoDto,
  StoFilterDto,
  GetParamsRequestDto,
  STO_STATUS,
} from './sto.dto';
import { throwError } from 'src/helpers/responseHandler';

// Mock entity - replace with actual entity when created
interface StoOffering {
  id: number;
  name: string;
  symbol: string;
  totalSupply: number;
  pricePerToken: number;
  minInvestment: number;
  maxInvestment: number;
  startDate: string;
  endDate: string;
  description: string;
  status: STO_STATUS;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class StoService {
  // Mock data - replace with actual repository injection
  private stoOfferings: StoOffering[] = [];
  private stoIdCounter = 1;

  async createStoOffering(data: CreateStoDto): Promise<StoOffering> {
    try {
      const stoOffering: StoOffering = {
        id: this.stoIdCounter++,
        name: data.name,
        symbol: data.symbol,
        totalSupply: data.totalSupply,
        pricePerToken: data.pricePerToken,
        minInvestment: data.minInvestment,
        maxInvestment: data.maxInvestment,
        startDate: data.startDate,
        endDate: data.endDate,
        description: data.description,
        status: data.status || STO_STATUS.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.stoOfferings.push(stoOffering);
      return stoOffering;
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async updateStoOffering(id: number, data: UpdateStoDto): Promise<StoOffering> {
    try {
      const stoOffering = this.stoOfferings.find(sto => sto.id === id);
      if (!stoOffering) {
        throwError('STO offering not found');
      }

      if (data.status) {
        stoOffering.status = data.status;
      }
      if (data.description) {
        stoOffering.description = data.description;
      }
      stoOffering.updatedAt = new Date();

      return stoOffering;
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async getStoOfferings(
    params: GetParamsRequestDto,
    filters: StoFilterDto,
  ): Promise<{ list: StoOffering[]; totalCount: number }> {
    try {
      const { page, limit } = params;
      const validatedPage = Math.max(page, 1);
      const validatedLimit = Math.max(limit, 1);
      const offset = (validatedPage - 1) * validatedLimit;

      let filteredOfferings = this.stoOfferings;

      // Apply filters
      if (filters.status) {
        filteredOfferings = filteredOfferings.filter(sto => sto.status === filters.status);
      }
      if (filters.search) {
        filteredOfferings = filteredOfferings.filter(sto => 
          sto.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          sto.symbol.toLowerCase().includes(filters.search.toLowerCase()) ||
          sto.description.toLowerCase().includes(filters.search.toLowerCase())
        );
      }

      const totalCount = filteredOfferings.length;
      const list = filteredOfferings.slice(offset, offset + validatedLimit);

      return { list, totalCount };
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async getStoOfferingById(id: number): Promise<StoOffering> {
    try {
      const stoOffering = this.stoOfferings.find(sto => sto.id === id);
      if (!stoOffering) {
        throwError('STO offering not found');
      }
      return stoOffering;
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async deleteStoOffering(id: number): Promise<void> {
    try {
      const index = this.stoOfferings.findIndex(sto => sto.id === id);
      if (index === -1) {
        throwError('STO offering not found');
      }
      this.stoOfferings.splice(index, 1);
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async getStoStats(): Promise<any> {
    try {
      const totalOfferings = this.stoOfferings.length;
      const activeOfferings = this.stoOfferings.filter(sto => sto.status === STO_STATUS.ACTIVE).length;
      const completedOfferings = this.stoOfferings.filter(sto => sto.status === STO_STATUS.COMPLETED).length;
      const totalValue = this.stoOfferings
        .filter(sto => sto.status === STO_STATUS.COMPLETED)
        .reduce((sum, sto) => sum + (sto.totalSupply * sto.pricePerToken), 0);

      return {
        totalOfferings,
        activeOfferings,
        completedOfferings,
        totalValue,
      };
    } catch (error) {
      throw new HttpException(error.message, error.status || 500);
    }
  }
} 