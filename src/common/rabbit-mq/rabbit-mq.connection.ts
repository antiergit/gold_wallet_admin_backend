export const RabbitMqConnection = {
  exchanges: [
    {
      name: 'exchange1',
      type: 'topic',
    },
  ],
  uri: String(process.env.RabbitMq),
  enableControllerDiscovery: false,
  channels: {
    'channel-1': {
      prefetchCount: 15,
      default: true,
    },
  },
};
