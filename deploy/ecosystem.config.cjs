module.exports = {
  apps: [
    {
      name: 'sindu-ai-chatbot',
      cwd: './chatbot',
      script: 'dist/index.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
