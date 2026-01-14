import { Sequelize } from 'sequelize-typescript';
import * as fs from 'fs';
import * as path from 'path';

export const seedDB = async (sequelize: Sequelize) => {
  const seedFilePath = path.join(
    process.cwd(),
    'dist/common/databases/mysql/seed/permissions.sql',
  );

  try {
    if (!fs.existsSync(seedFilePath)) {
      throw new Error(`File not found: ${seedFilePath}`);
    }
    const query = fs.readFileSync(seedFilePath, 'utf-8');
    await sequelize.query(query);
  } catch (error) {
    console.error(`Error executing seed file:`, error);
  }
};
