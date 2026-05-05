const ReportModel = require('../models/report.model');
const { getEvidenceImageUrl } = require('../shared/providers/storage.provider');

const ReportController = {
  async createReport(req, res, next) {
    try {
      const reporterId = req.user.id;
      const { reportedUserId, targetType, targetId, communityId, subject, description } = req.body;
      
      let evidenceImage = null;
      if (req.file) {
        evidenceImage = getEvidenceImageUrl(req.file.filename);
      }

      const report = await ReportModel.createReport({
        reporterId, 
        reportedUserId, 
        targetType, 
        targetId, 
        communityId: communityId || null, 
        subject, 
        description, 
        evidenceImage
      });

      return res.status(201).json({ success: true, data: report });
    } catch(err) { next(err); }
  },

  async getReports(req, res, next) {
    try {
      const reports = await ReportModel.getReports();
      return res.status(200).json({ success: true, data: reports });
    } catch(err) { next(err); }
  },

  async handleReportAction(req, res, next) {
    try {
      const { reportId } = req.params;
      const { action } = req.body; // 'penalize' or 'cancel'

      if (action === 'penalize') {
        const report = await ReportModel.updateReportStatus(reportId, 'penalized');
        if (!report) return res.status(404).json({ success: false, message: 'Report no encontrado' });
        
        await ReportModel.applyPenalty(report.reported_student_id, 5);
        return res.status(200).json({ success: true, message: 'Usuario penalizado por 5 días' });
      } 
      else if (action === 'cancel') {
        await ReportModel.updateReportStatus(reportId, 'dismissed');
        return res.status(200).json({ success: true, message: 'Reporte cancelado' });
      }

      return res.status(400).json({ success: false, message: 'Acción no válida' });
    } catch(err) { next(err); }
  }
};

module.exports = ReportController;
