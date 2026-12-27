import os
import datetime
import qrcode
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from backend.config import settings

def generate_patient_pdf_report(
    prediction_data: dict,
    patient_name: str,
    patient_email: str,
    age: int = 35,
    gender: str = "Unspecified",
    doctor_notes: str = None
) -> str:
    filename = f"Report_{prediction_data.get('prediction_type', 'health')}_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    filepath = os.path.join(settings.PDF_DIR, filename)
    
    doc = SimpleDocTemplate(
        filepath,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=colors.HexColor('#0F172A')
    )
    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#0D9488')
    )
    heading_style = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        leading=18,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=10,
        spaceAfter=6
    )
    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#334155')
    )
    
    elements = []
    
    # 1. Header Banner Table
    header_text = f"<b>MediPredict AI Healthcare Report</b><br/><font size=9 color='#64748B'>Intelligent Multi-Disease Diagnostics & Clinical Intelligence</font>"
    date_text = f"<b>Date:</b> {datetime.datetime.now().strftime('%B %d, %Y')}<br/><b>Report ID:</b> MP-{np_hash(patient_email)}"
    
    header_data = [
        [Paragraph(header_text, title_style), Paragraph(date_text, body_style)]
    ]
    header_table = Table(header_data, colWidths=[380, 160])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ALIGN', (1,0), (1,0), 'RIGHT')
    ]))
    elements.append(header_table)
    elements.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor('#0D9488'), spaceBefore=8, spaceAfter=12))
    
    # 2. Patient Demographics Block
    demo_data = [
        [
            Paragraph(f"<b>Patient Name:</b> {patient_name}", body_style),
            Paragraph(f"<b>Age / Gender:</b> {age} yrs / {gender}", body_style)
        ],
        [
            Paragraph(f"<b>Email:</b> {patient_email}", body_style),
            Paragraph(f"<b>Diagnostic Module:</b> {prediction_data.get('prediction_type', '').replace('_', ' ').title()}", body_style)
        ]
    ]
    demo_table = Table(demo_data, colWidths=[270, 270])
    demo_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('PADDING', (0,0), (-1,-1), 8),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#E2E8F0')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE')
    ]))
    elements.append(demo_table)
    elements.append(Spacer(1, 14))
    
    # 3. Clinical Prediction Results Table
    risk_level = prediction_data.get('risk_level', 'Low')
    risk_color = colors.HexColor('#16A34A') if risk_level in ['Low'] else (
        colors.HexColor('#D97706') if risk_level in ['Moderate'] else colors.HexColor('#DC2626')
    )
    
    res_title = Paragraph(f"<font color='white'><b>PREDICTION RESULT: {prediction_data.get('prediction_result', 'N/A').upper()}</b></font>", body_style)
    
    results_matrix = [
        [Paragraph("<b>Risk Metric</b>", body_style), Paragraph("<b>Value / Assessment</b>", body_style)],
        [Paragraph("Assessment Classification", body_style), Paragraph(f"<b>{prediction_data.get('prediction_result', '')}</b>", body_style)],
        [Paragraph("Calculated Risk Percentage", body_style), Paragraph(f"<b>{prediction_data.get('risk_percentage', 0)}%</b>", body_style)],
        [Paragraph("Model Confidence Level", body_style), Paragraph(f"<b>{prediction_data.get('confidence_score', 0)}%</b>", body_style)],
        [Paragraph("Risk Stratification Category", body_style), Paragraph(f"<b>{risk_level.upper()} RISK</b>", body_style)]
    ]
    
    res_table = Table(results_matrix, colWidths=[240, 300])
    res_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (1,0), colors.HexColor('#0F172A')),
        ('TEXTCOLOR', (0,0), (1,0), colors.white),
        ('BACKGROUND', (0,1), (-1,-1), colors.HexColor('#FFFFFF')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('PADDING', (0,0), (-1,-1), 6)
    ]))
    
    elements.append(Paragraph("Diagnostic Summary & Risk Assessment", heading_style))
    elements.append(res_table)
    elements.append(Spacer(1, 14))
    
    # 4. Explainable AI - Key Contributing Factors
    shap_factors = prediction_data.get('feature_importance', [])[:4]
    if shap_factors:
        elements.append(Paragraph("Explainable AI (SHAP) - Key Risk Factors", heading_style))
        factor_rows = [[Paragraph("<b>Feature Parameter</b>", body_style), Paragraph("<b>Observed Value</b>", body_style), Paragraph("<b>Impact Effect</b>", body_style)]]
        for f in shap_factors:
            effect_color = "#DC2626" if "Increases" in f.get('effect', '') else "#16A34A"
            factor_rows.append([
                Paragraph(f.get('feature_name', ''), body_style),
                Paragraph(str(f.get('value', '')), body_style),
                Paragraph(f"<font color='{effect_color}'><b>{f.get('effect', '')}</b></font>", body_style)
            ])
        fact_table = Table(factor_rows, colWidths=[240, 140, 160])
        fact_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#F1F5F9')),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('PADDING', (0,0), (-1,-1), 5)
        ]))
        elements.append(fact_table)
        elements.append(Spacer(1, 14))

    # 5. Clinical & Lifestyle Recommendations
    recs = prediction_data.get('recommendations', [])
    if recs:
        elements.append(Paragraph("Personalized Action Plan & Clinical Guidance", heading_style))
        for r in recs:
            elements.append(Paragraph(f"• {r}", body_style))
            elements.append(Spacer(1, 3))
        elements.append(Spacer(1, 10))
        
    # 6. Doctor Signed Notes & Verification QR Code
    elements.append(Paragraph("Attending Physician Notes & Digital Verification", heading_style))
    notes_content = doctor_notes if doctor_notes else "Report dynamically generated via MediPredict AI Diagnostics Pipeline. Awaiting doctor signature."
    
    # Generate verification QR Code
    qr_img = generate_qr_code_image(f"VERIFIED: MediPredict-AI | Patient: {patient_name} | Date: {datetime.datetime.now().strftime('%Y-%m-%d')}")
    
    doc_data = [
        [Paragraph(f"<b>Doctor Notes:</b><br/>{notes_content}", body_style), qr_img]
    ]
    doc_table = Table(doc_data, colWidths=[420, 120])
    doc_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#CBD5E1')),
        ('PADDING', (0,0), (-1,-1), 8),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ALIGN', (1,0), (1,0), 'RIGHT')
    ]))
    elements.append(doc_table)
    
    doc.build(elements)
    return filepath

def generate_qr_code_image(data_str: str) -> Image:
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=3,
        border=1,
    )
    qr.add_data(data_str)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)
    
    return Image(buffer, width=70, height=70)

def np_hash(text: str) -> str:
    import hashlib
    return hashlib.md5(text.encode()).hexdigest()[:8].upper()
