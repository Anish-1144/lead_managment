/**
 * PM2 process manager — run from project root:
 *   pm2 start ecosystem.config.cjs
 *   pm2 save && pm2 startup
 */
module.exports = {
  apps: [
    {
      name: "leadtrack-api",
      cwd: "./backend",
      script: "src/server.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 7845,
        HOST: "0.0.0.0",
      },
    },
    {
      name: "leadtrack-web",
      cwd: "./frontned",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3847 -H 0.0.0.0",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "768M",
      env: {
        NODE_ENV: "production",
        PORT: 3847,
      },
    },
  ],
}
