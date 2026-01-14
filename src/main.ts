// Load Zookeeper config before importing any other modules
import { preBootstrap } from './pre-bootstrap';

// Call preBootstrap immediately
preBootstrap().then(() => {
  // Only import other modules after Zookeeper config is loaded
  import('./app-bootstrap');
}).catch((error) => {
  console.error('Failed to pre-bootstrap:', error);
  process.exit(1);
});
