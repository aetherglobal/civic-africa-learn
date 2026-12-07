for (const file of ['.env', '../web/.env']) {
  try {
    process.loadEnvFile(file);
  } catch {}
}
