import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export const exportSoilReportToPDF = async (report: any) => {
  const htmlContent = `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 30px; color: #1e293b; }
          .header { text-align: center; border-bottom: 2px solid #16a34a; padding-bottom: 20px; margin-bottom: 30px; }
          .title { font-size: 28px; color: #16a34a; font-weight: bold; margin: 0; }
          .subtitle { font-size: 14px; color: #64748b; margin-top: 5px; }
          .section { margin-bottom: 25px; }
          .section-title { font-size: 18px; font-weight: bold; color: #0f172a; margin-bottom: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; }
          .grid { display: flex; flex-wrap: wrap; margin-bottom: 15px; }
          .grid-item { flex: 1; min-width: 150px; background-color: #f8fafc; border: 1px solid #f1f5f9; padding: 15px; border-radius: 8px; margin: 5px; }
          .label { font-size: 12px; color: #64748b; font-weight: bold; text-transform: uppercase; }
          .value { font-size: 20px; color: #0f172a; font-weight: bold; margin-top: 5px; }
          .recommendations { background-color: #f0fdf4; border: 1px dashed #bbf7d0; padding: 20px; border-radius: 8px; }
          .footer { text-align: center; font-size: 12px; color: #64748b; margin-top: 50px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">GramaRise Soil Intelligence</div>
          <div class="subtitle">AI-Generated Soil Analysis & Recommendation Report</div>
        </div>

        <div class="section">
          <div class="section-title">Soil Metrics</div>
          <div class="grid">
            <div class="grid-item">
              <div class="label">Soil Type</div>
              <div class="value">${report.soil_type || 'Loamy'}</div>
            </div>
            <div class="grid-item">
              <div class="label">pH Level</div>
              <div class="value">${report.ph}</div>
            </div>
            <div class="grid-item">
              <div class="label">Soil Health Score</div>
              <div class="value">${report.score || 85}/100</div>
            </div>
          </div>
          <div class="grid">
            <div class="grid-item">
              <div class="label">Nitrogen (N)</div>
              <div class="value">${report.nitrogen} ppm</div>
            </div>
            <div class="grid-item">
              <div class="label">Phosphorus (P)</div>
              <div class="value">${report.phosphorus} ppm</div>
            </div>
            <div class="grid-item">
              <div class="label">Potassium (K)</div>
              <div class="value">${report.potassium} ppm</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">AI Recommendation</div>
          <div class="recommendations">
            <p><strong>Suitable Crops:</strong> ${report.crop_suitability || 'Rice, Sugarcane, Vegetables'}</p>
            <p><strong>Fertilizer Suggestions:</strong> ${report.fertilizer_recommendation || 'Apply organic compost rich in nitrogen to stabilize active vegetative growth.'}</p>
            <p><strong>Seasonal Advice:</strong> Maintain soil moisture level at approximately 60% relative humidity. Excellent suitability for wet season crops.</p>
          </div>
        </div>

        <div class="footer">
          Report generated automatically by GramaRise Super App. All rights reserved.
        </div>
      </body>
    </html>
  `;

  try {
    const { uri } = await Print.printToFileAsync({ html: htmlContent });
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Soil Report' });
  } catch (error) {
    console.error("Failed to generate PDF:", error);
  }
};
