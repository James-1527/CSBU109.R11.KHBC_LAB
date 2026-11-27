const cron = require('node-cron');
const Product = require('../models/Product');

function startAutoArchiveJob() {
  // Test: '* * * * *' (mỗi phút). Production: '0 * * * *' (hàng giờ).
  cron.schedule('* * * * *', async () => {
    console.log('[CRON] Running auto-archive at', new Date().toISOString());
    try {
      // For testing: 2 minutes. For production: 24 * 60 * 60 * 1000
      const timeWindow = new Date(Date.now() - 2 * 60 * 1000);

      const result = await Product.updateMany(
        {
          status: { $ne: 'archived' },
          quantity: 0,
          updatedAt: { $lt: timeWindow }
        },
        { status: 'archived' }
      );

      console.log(`[CRON] Auto-archive: ${result.modifiedCount} product(s) archived`);
    } catch (error) {
      console.error('[CRON] Auto-archive failed:', error.message);
    }
  });
}

module.exports = { startAutoArchiveJob };
