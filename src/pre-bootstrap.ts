import { loadZookeeperConfig } from './common/zookeeper/zookeeper.service';

// This script loads Zookeeper config before any other modules are imported
async function preBootstrap() {
  try {
    console.log('Loading configuration from Zookeeper...');
    await loadZookeeperConfig();
    console.log('✅ Zookeeper configuration loaded successfully');
  } catch (error) {
    console.error('❌ Failed to load Zookeeper configuration:', error.message);
    console.error('Application cannot start without Zookeeper configuration');
    process.exit(1);
  }
}

// Export the function to be called before importing any other modules
export { preBootstrap }; 