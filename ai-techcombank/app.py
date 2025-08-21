from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl, validator
import os
import re
import pandas as pd
import numpy as np
import sklearn
from pathlib import Path
import PyPDF2
import pdfplumber
import torch
import torch.nn as nn
from transformers import AutoTokenizer, AutoModel, AutoConfig
import joblib
import warnings
from sklearn.preprocessing import StandardScaler
from transformers import AutoTokenizer, AutoModelForTokenClassification
from transformers import pipeline
import torch
import requests
import tempfile
import uvicorn
from typing import Optional, Dict, Any
import logging
from datetime import datetime
import xgboost

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Suppress warnings
warnings.filterwarnings('ignore')

# ===== FASTAPI APP SETUP =====
app = FastAPI(
    title="ESG Analysis API", 
    version="1.0.0",
    description="API for analyzing ESG content from PDF documents stored in Supabase"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== PYDANTIC MODELS =====
class ESGAnalysisRequest(BaseModel):
    file_url: HttpUrl
    filename: str = "uploaded_document"
    company_name: Optional[str] = None
    
    @validator('file_url')
    def validate_url(cls, v):
        url_str = str(v)
        # Accept both Supabase and Cloudinary URLs
        if not any(domain in url_str for domain in ['supabase.co', 'cloudinary.com', 'amazonaws.com']):
            raise ValueError('URL must be from Supabase, Cloudinary, or AWS S3')
        return v

class ESGScore(BaseModel):
    e_score: float
    s_score: float
    g_score: float
    overall_score: Optional[float] = None
    
    def __init__(self, **data):
        super().__init__(**data)
        # Calculate overall score as weighted average
        if self.overall_score is None:
            self.overall_score = round((self.e_score + self.s_score + self.g_score) / 3, 2)

class ESGAnalysisResponse(BaseModel):
    filename: str
    company_name: Optional[str] = None
    esg_cluster: str
    scores: ESGScore
    metrics: Dict[str, int]
    analysis_metadata: Dict[str, Any]
    success: bool
    message: str
    processed_at: datetime

class HealthResponse(BaseModel):
    status: str
    models_loaded: bool
    message: str
    version: str

# ===== PDF PROCESSING FUNCTIONS =====
def read_pdf_with_pdfplumber(file_path: str) -> str:
    """Read PDF using pdfplumber - better for complex layouts"""
    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        logger.error(f"Error reading {file_path} with pdfplumber: {e}")
        raise
    return text

def pdf_to_text(pdf_path: str) -> str:
    """Convert PDF to text"""
    if not os.path.exists(pdf_path):
        raise FileNotFoundError(f"PDF file not found: {pdf_path}")
    
    logger.info(f'Extracting text from PDF: {pdf_path}')
    text = read_pdf_with_pdfplumber(pdf_path)
    
    if not text.strip():
        raise ValueError("No text extracted from PDF")
    
    return text

def download_pdf_from_url(url: str) -> str:
    """Download PDF from URL and save to temporary file"""
    try:
        logger.info(f"Downloading PDF from: {url}")
        
        # Handle different URL types
        headers = {}
        if 'supabase.co' in str(url):
            # Add any necessary headers for Supabase
            headers['User-Agent'] = 'ESG-Analysis-API/1.0'
        
        response = requests.get(str(url), headers=headers, stream=True, timeout=30)
        response.raise_for_status()
        
        # Verify content type
        content_type = response.headers.get('content-type', '')
        if 'pdf' not in content_type.lower() and 'application/pdf' not in content_type.lower():
            logger.warning(f"Content type may not be PDF: {content_type}")
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
            for chunk in response.iter_content(chunk_size=8192):
                tmp_file.write(chunk)
            
            logger.info(f"PDF downloaded successfully to: {tmp_file.name}")
            return tmp_file.name
            
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to download PDF: {e}")
        raise HTTPException(status_code=400, detail=f"Failed to download PDF: {str(e)}")

# ===== ESG KEYWORDS (same as original) =====
esg_keywords = {
    'Environmental': {
        'climate_action': [
            # Climate & Carbon
            'khí hậu', 'biến đổi khí hậu', 'carbon', 'khí thải', 'phát thải', 'giảm phát thải',
            'trung hòa carbon', 'net zero', 'carbon footprint', 'tác động khí hậu', 'thích ứng khí hậu',
            'cam kết khí hậu', 'mục tiêu khí hậu', 'kế hoạch khí hậu', 'chiến lược khí hậu',
            'climate change', 'greenhouse gas', 'GHG', 'carbon emission', 'carbon neutral',
            'carbon reduction', 'decarbonization', 'climate resilience', 'climate action',
            'climate strategy', 'climate commitment', 'emission reduction', 'low carbon'
        ],
        
        'energy_transition': [
            # Energy & Technology
            'năng lượng tái tạo', 'năng lượng xanh', 'năng lượng sạch', 'tiết kiệm năng lượng',
            'hiệu quả năng lượng', 'chuyển đổi năng lượng', 'công nghệ xanh', 'công nghệ sạch',
            'điện mặt trời', 'điện gió', 'điện biomass', 'điện hạt nhân', 'thủy điện',
            'hệ thống năng lượng thông minh', 'lưới điện thông minh', 'lưu trữ năng lượng',
            'renewable energy', 'clean energy', 'green energy', 'energy efficiency',
            'energy transition', 'solar power', 'wind power', 'hydroelectric', 'biomass',
            'smart grid', 'energy storage', 'clean technology', 'green technology'
        ],
        
        'circular_economy': [
            # Waste & Circular Economy
            'kinh tế tuần hoàn', 'quản lý chất thải', 'tái chế', 'tái sử dụng', 'giảm thiểu chất thải',
            'xử lý chất thải', 'phân loại rác', 'ủ compost', 'biogas', 'zero waste',
            'giảm-tái sử dụng-tái chế', '3R', 'bao bì sinh học', 'bao bì tái chế', 'nhựa sinh học',
            'thiết kế xanh', 'sản phẩm xanh', 'chu trình sống sản phẩm', 'eco-design',
            'circular economy', 'waste management', 'recycling', 'upcycling', 'reuse',
            'waste reduction', 'zero waste', 'biodegradable', 'compostable',
            'life cycle assessment', 'LCA', 'sustainable design', 'green products'
        ],
        
        'water_stewardship': [
            # Water Management
            'quản lý nước', 'tiết kiệm nước', 'bảo vệ nguồn nước', 'chất lượng nước',
            'xử lý nước thải', 'tái sử dụng nước', 'hiệu quả sử dụng nước', 'bảo tồn nước',
            'nguồn tài nguyên nước', 'nước sạch', 'an toàn nước', 'thu gom nước mưa',
            'nước ngầm', 'ô nhiễm nước', 'giám sát chất lượng nước', 'tiêu chuẩn nước',
            'water management', 'water conservation', 'water efficiency', 'water quality',
            'water treatment', 'water recycling', 'water stewardship', 'clean water',
            'water safety', 'water security', 'water footprint', 'sustainable water'
        ],
        
        'biodiversity_nature': [
            # Biodiversity & Ecosystem
            'đa dạng sinh học', 'bảo vệ môi trường', 'bảo tồn thiên nhiên', 'hệ sinh thái',
            'môi trường sống', 'bảo vệ động vật hoang dã', 'bảo vệ thực vật', 'rừng bền vững',
            'trồng rừng', 'phục hồi rừng', 'chống phá rừng', 'khu bảo tồn', 'vườn quốc gia',
            'bảo vệ san hô', 'bảo vệ đại dương', 'phục hồi hệ sinh thái', 'dịch vụ hệ sinh thái',
            'biodiversity', 'ecosystem', 'conservation', 'wildlife protection', 'habitat',
            'sustainable forestry', 'deforestation', 'reforestation', 'marine conservation',
            'coral reef', 'ecosystem restoration', 'natural capital', 'ecosystem services'
        ],
        
        'sustainable_practices': [
            # Agriculture & Supply Chain
            'nông nghiệp bền vững', 'canh tác bền vững', 'chăn nuôi bền vững', 'nông nghiệp hữu cơ',
            'chuỗi cung ứng bền vững', 'nguồn cung bền vững', 'truy xuất nguồn gốc',
            'thương mại công bằng', 'công bằng trong thương mại', 'chứng nhận bền vững',
            'tiêu chuẩn môi trường', 'quản lý môi trường', 'ISO 14001', 'EMAS',
            'sustainable agriculture', 'organic farming', 'sustainable sourcing',
            'supply chain sustainability', 'traceability', 'fair trade', 'certification',
            'environmental management', 'sustainable procurement', 'green supply chain'
        ],
        
        'pollution_prevention': [
            # Pollution & Contamination
            'ô nhiễm không khí', 'ô nhiễm nước', 'ô nhiễm đất', 'chất độc hại',
            'kiểm soát ô nhiễm', 'giảm ô nhiễm', 'phòng ngừa ô nhiễm', 'làm sạch môi trường',
            'chất thải nguy hại', 'hóa chất độc', 'kim loại nặng', 'pesticide', 'phân bón hóa học',
            'tiếng ồn', 'ô nhiễm ánh sáng', 'bức xạ', 'vi nhựa', 'chất gây ung thư',
            'air pollution', 'water pollution', 'soil contamination', 'toxic substances',
            'pollution control', 'environmental remediation', 'hazardous waste',
            'chemical pollution', 'noise pollution', 'light pollution', 'microplastics'
        ]
    },
    
    'Social': {
        'workforce_development': [
            # Employee Relations & Development
            'phúc lợi nhân viên', 'quyền lợi nhân viên', 'chăm sóc nhân viên', 'phát triển nhân viên',
            'đào tạo và phát triển', 'nâng cao kỹ năng', 'học tập suốt đời', 'chuyển đổi số nhân sự',
            'cân bằng cuộc sống công việc', 'sức khỏe tinh thần', 'stress công việc', 'burnout',
            'môi trường làm việc tích cực', 'văn hóa doanh nghiệp', 'gắn kết nhân viên',
            'employee welfare', 'employee benefits', 'workforce development', 'skill development',
            'lifelong learning', 'digital transformation', 'work-life balance', 'mental health',
            'employee engagement', 'corporate culture', 'talent development', 'career growth'
        ],
        
        'health_safety': [
            # Occupational Health & Safety
            'an toàn lao động', 'sức khỏe nghề nghiệp', 'an toàn tại nơi làm việc',
            'phòng ngừa tai nạn', 'quản lý rủi ro an toàn', 'thiết bị bảo hộ', 'đào tạo an toàn',
            'khám sức khỏe định kỳ', 'chăm sóc sức khỏe', 'bảo hiểm y tế', 'hỗ trợ y tế',
            'sức khỏe cộng đồng', 'an toàn thực phẩm', 'vệ sinh công nghiệp', 'ergonomics',
            'occupational safety', 'workplace safety', 'health and safety', 'accident prevention',
            'safety management', 'safety training', 'health insurance', 'healthcare',
            'public health', 'food safety', 'industrial hygiene', 'occupational health'
        ],
        
        'diversity_inclusion': [
            # Diversity, Equity & Inclusion
            'đa dạng và hòa nhập', 'bình đẳng giới', 'bình đẳng cơ hội', 'không phân biệt đối xử',
            'đa dạng văn hóa', 'đa dạng thế hệ', 'đa dạng sắc tộc', 'đa dạng tôn giáo',
            'hòa nhập người khuyết tật', 'tiếp cận cho người khuyết tật', 'thiết kế toàn diện',
            'lãnh đạo đa dạng', 'cơ hội thăng tiến công bằng', 'lương bình đẳng', 'gender pay gap',
            'diversity and inclusion', 'gender equality', 'equal opportunity', 'non-discrimination',
            'cultural diversity', 'ethnic diversity', 'age diversity', 'disability inclusion',
            'inclusive design', 'diverse leadership', 'pay equity', 'unconscious bias'
        ],
        
        'community_engagement': [
            # Community Development & Social Impact
            'phát triển cộng đồng', 'đầu tư vào cộng đồng', 'tác động xã hội', 'trách nhiệm xã hội',
            'hoạt động từ thiện', 'tình nguyện viên', 'hỗ trợ giáo dục', 'học bổng',
            'xóa đói giảm nghèo', 'phát triển kinh tế địa phương', 'tạo việc làm', 'doanh nghiệp xã hội',
            'đối tác cộng đồng', 'tham gia cộng đồng', 'lắng nghe cộng đồng', 'phản hồi cộng đồng',
            'community development', 'social impact', 'community investment', 'social responsibility',
            'philanthropy', 'volunteering', 'education support', 'poverty alleviation',
            'local economic development', 'job creation', 'social enterprise', 'community partnership'
        ],
        
        'human_rights': [
            # Human Rights & Labor Standards
            'quyền con người', 'quyền cơ bản', 'quyền lao động', 'tiêu chuẩn lao động',
            'tự do kết hội', 'quyền thương lượng tập thể', 'không lao động cưỡng bức',
            'không lao động trẻ em', 'tuổi lao động tối thiểu', 'điều kiện làm việc nhân đạo',
            'tôn trọng nhân phẩm', 'công bằng và bình đẳng', 'quyền riêng tư', 'tự do ngôn luận',
            'human rights', 'fundamental rights', 'labor rights', 'labor standards',
            'freedom of association', 'collective bargaining', 'forced labor', 'child labor',
            'decent work', 'fair treatment', 'dignity', 'privacy rights', 'freedom of speech'
        ],
        
        'customer_stakeholder': [
            # Customer Relations & Stakeholder Engagement
            'trải nghiệm khách hàng', 'hài lòng khách hàng', 'chất lượng dịch vụ', 'dịch vụ khách hàng',
            'an toàn sản phẩm', 'chất lượng sản phẩm', 'trách nhiệm sản phẩm', 'bảo vệ người tiêu dùng',
            'quyền khách hàng', 'minh bạch thông tin sản phẩm', 'marketing có trách nhiệm',
            'tiếp cận công bằng', 'giá cả hợp lý', 'bảo vệ dữ liệu khách hàng', 'quyền riêng tư',
            'customer experience', 'customer satisfaction', 'service quality', 'product safety',
            'product quality', 'consumer protection', 'customer rights', 'responsible marketing',
            'fair access', 'fair pricing', 'data protection', 'privacy protection'
        ],
        
        'financial_inclusion': [
            # Financial Access & Inclusion
            'tài chính toàn diện', 'tiếp cận tài chính', 'bao trùm tài chính', 'dịch vụ tài chính cơ bản',
            'giáo dục tài chính', 'hiểu biết tài chính', 'tín dụng vi mô', 'cho vay có trách nhiệm',
            'ngân hàng số', 'thanh toán số', 'fintech', 'công nghệ tài chính', 'blockchain',
            'dịch vụ tài chính xanh', 'đầu tư có tác động', 'tài chính bền vững', 'ESG investing',
            'financial inclusion', 'financial access', 'financial literacy', 'microfinance',
            'responsible lending', 'digital banking', 'digital payments', 'fintech',
            'green finance', 'sustainable finance', 'impact investing', 'ESG investing'
        ]
    },
    
    'Governance': {
        'corporate_governance': [
            # Board & Management Structure
            'quản trị công ty', 'hội đồng quản trị', 'ban giám đốc', 'ban điều hành',
            'cơ cấu quản trị', 'thành viên độc lập', 'ban kiểm soát', 'ủy ban chuyên môn',
            'ủy ban kiểm toán', 'ủy ban nhân sự', 'ủy ban lương thưởng', 'ủy ban rủi ro',
            'đánh giá hiệu quả quản trị', 'quy trình ra quyết định', 'phân quyền và ủy quyền',
            'corporate governance', 'board of directors', 'executive management', 'independent directors',
            'board committees', 'audit committee', 'governance structure', 'decision making',
            'board effectiveness', 'management oversight', 'corporate structure'
        ],
        
        'ethics_integrity': [
            # Business Ethics & Anti-Corruption
            'đạo đức kinh doanh', 'liêm chính', 'minh bạch', 'trung thực', 'chính trực',
            'chống tham nhũng', 'chống hối lộ', 'xung đột lợi ích', 'quy tắc ứng xử',
            'văn hóa đạo đức', 'đường dây nóng đạo đức', 'tố giác vi phạm', 'whistleblowing',
            'quà tặng và tiếp khách', 'lợi ích cá nhân', 'giao dịch liên quan', 'fair dealing',
            'business ethics', 'integrity', 'transparency', 'anti-corruption', 'anti-bribery',
            'conflict of interest', 'code of conduct', 'ethical culture', 'whistleblowing',
            'gift policy', 'related party transactions', 'fair dealing', 'honest business'
        ],
        
        'risk_management': [
            # Enterprise Risk Management
            'quản lý rủi ro', 'quản lý rủi ro doanh nghiệp', 'đánh giá rủi ro', 'kiểm soát rủi ro',
            'giảm thiểu rủi ro', 'chuyển giao rủi ro', 'chấp nhận rủi ro', 'tránh rủi ro',
            'rủi ro chiến lược', 'rủi ro vận hành', 'rủi ro tài chính', 'rủi ro tuân thủ',
            'rủi ro danh tiếng', 'rủi ro công nghệ', 'rủi ro mạng', 'rủi ro khí hậu',
            'risk management', 'enterprise risk management', 'risk assessment', 'risk control',
            'risk mitigation', 'strategic risk', 'operational risk', 'financial risk',
            'compliance risk', 'reputational risk', 'cyber risk', 'climate risk'
        ],
        
        'compliance_legal': [
            # Regulatory Compliance & Legal
            'tuân thủ pháp luật', 'tuân thủ quy định', 'tuân thủ luật định', 'chính sách tuân thủ',
            'kiểm tra tuân thủ', 'giám sát tuân thủ', 'báo cáo tuân thủ', 'đảm bảo tuân thủ',
            'yêu cầu pháp lý', 'nghĩa vụ pháp lý', 'chế tài', 'vi phạm pháp luật',
            'chứng nhận', 'giấy phép', 'đăng ký', 'phê duyệt', 'kiểm định', 'kiểm tra',
            'legal compliance', 'regulatory compliance', 'compliance policy', 'compliance monitoring',
            'legal requirements', 'regulatory requirements', 'certification', 'licensing',
            'regulatory approval', 'audit', 'inspection', 'enforcement'
        ],
        
        'transparency_disclosure': [
            # Transparency & Reporting
            'minh bạch thông tin', 'công bố thông tin', 'báo cáo', 'công khai',
            'báo cáo thường niên', 'báo cáo bền vững', 'báo cáo ESG', 'báo cáo tài chính',
            'thông tin bắt buộc', 'thông tin tự nguyện', 'tiêu chuẩn báo cáo', 'chất lượng báo cáo',
            'kiểm toán độc lập', 'xác minh bên thứ ba', 'đảm bảo chất lượng', 'reliability',
            'transparency', 'disclosure', 'reporting', 'annual report', 'sustainability report',
            'ESG reporting', 'financial reporting', 'mandatory disclosure', 'voluntary disclosure',
            'reporting standards', 'independent audit', 'third party verification', 'assurance'
        ],
        
        'stakeholder_relations': [
            # Stakeholder Engagement & Communication
            'quan hệ bên liên quan', 'tương tác bên liên quan', 'giao tiếp bên liên quan',
            'quan hệ cổ đông', 'quan hệ nhà đầu tư', 'đối thoại với cổ đông', 'đại hội cổ đông',
            'lắng nghe ý kiến', 'thu thập phản hồi', 'tham vấn', 'đối thoại', 'hợp tác',
            'xây dựng niềm tin', 'uy tín', 'danh tiếng', 'thương hiệu', 'hình ảnh công ty',
            'stakeholder engagement', 'stakeholder relations', 'shareholder relations',
            'investor relations', 'stakeholder dialogue', 'feedback', 'consultation',
            'trust building', 'reputation', 'corporate image', 'brand reputation'
        ],
        
        'cybersecurity_data': [
            # Information Security & Data Protection
            'an ninh mạng', 'bảo mật thông tin', 'an toàn thông tin', 'bảo vệ dữ liệu',
            'quyền riêng tư', 'bảo mật dữ liệu cá nhân', 'GDPR', 'luật bảo vệ dữ liệu',
            'kiểm soát truy cập', 'xác thực', 'ủy quyền', 'mã hóa', 'firewall',
            'sao lưu dữ liệu', 'khôi phục thảm họa', 'liên tục hoạt động', 'ứng phó sự cố',
            'cybersecurity', 'information security', 'data protection', 'privacy',
            'data privacy', 'GDPR compliance', 'access control', 'authentication',
            'encryption', 'data backup', 'disaster recovery', 'business continuity'
        ],
        
        'innovation_technology': [
            # Digital Innovation & Technology Governance
            'đổi mới sáng tạo', 'chuyển đổi số', 'công nghệ mới', 'công nghệ số',
            'trí tuệ nhân tạo', 'AI', 'machine learning', 'big data', 'phân tích dữ liệu',
            'blockchain', 'IoT', 'cloud computing', 'tự động hóa', 'robotics',
            'quản trị công nghệ', 'quản trị dữ liệu', 'quản trị AI', 'đạo đức AI',
            'innovation', 'digital transformation', 'emerging technology', 'artificial intelligence',
            'machine learning', 'big data', 'data analytics', 'blockchain', 'IoT',
            'technology governance', 'data governance', 'AI governance', 'AI ethics'
        ]
    }
}

# Mapping categories to main ESG pillars for easy classification
esg_category_mapping = {
    'Environmental': [
        'climate_action', 'energy_transition', 'circular_economy', 
        'water_stewardship', 'biodiversity_nature', 'sustainable_practices', 
        'pollution_prevention'
    ],
    'Social': [
        'workforce_development', 'health_safety', 'diversity_inclusion',
        'community_engagement', 'human_rights', 'customer_stakeholder',
        'financial_inclusion'
    ],
    'Governance': [
        'corporate_governance', 'ethics_integrity', 'risk_management',
        'compliance_legal', 'transparency_disclosure', 'stakeholder_relations',
        'cybersecurity_data', 'innovation_technology'
    ]
}

# Create flattened keyword list
all_esg_keywords = []
for category in esg_keywords.values():
    for subcategory_keywords in category.values():
        all_esg_keywords.extend(subcategory_keywords)

all_esg_keywords_lower = [keyword.lower() for keyword in all_esg_keywords]

# ===== SENTIMENT ANALYSIS MODEL =====
class FastSentimentRegressor(nn.Module):
    """Lightweight sentiment regression model using DistilBERT"""
    def __init__(self, model_name='distilbert-base-multilingual-cased', dropout_rate=0.3):
        super(FastSentimentRegressor, self).__init__()
        
        # Load pre-trained model
        self.config = AutoConfig.from_pretrained(model_name)
        self.transformer = AutoModel.from_pretrained(model_name)
        
        # Regression head
        self.dropout = nn.Dropout(dropout_rate)
        self.regressor = nn.Sequential(
            nn.Linear(self.config.hidden_size, 256),
            nn.ReLU(),
            nn.Dropout(dropout_rate),
            nn.Linear(256, 64),
            nn.ReLU(),
            nn.Dropout(dropout_rate),
            nn.Linear(64, 1),
            nn.Sigmoid()  # Output between 0-1
        )
        
    def forward(self, input_ids, attention_mask):
        # Get transformer outputs
        outputs = self.transformer(
            input_ids=input_ids,
            attention_mask=attention_mask
        )
        
        # Use [CLS] token representation
        pooled_output = outputs.last_hidden_state[:, 0]  # [CLS] token
        
        # Apply dropout and regression head
        pooled_output = self.dropout(pooled_output)
        score = self.regressor(pooled_output)
        
        return score.squeeze()  # Remove last dimension

def load_sentiment_model(model_path='sentiment_regressor_complete.pth', device='cpu'):
    """Load the trained sentiment regression model"""
    try:
        logger.info(f"Loading sentiment model from {model_path}...")
        
        # Set device
        device = torch.device(device)
        
        # Load model checkpoint
        checkpoint = torch.load(model_path, map_location=device, weights_only=False)
        config = checkpoint['config']
        
        # Initialize model
        model = FastSentimentRegressor(
            model_name=config['model_name'],
            dropout_rate=config['dropout_rate']
        )
        
        # Load trained weights
        model.load_state_dict(checkpoint['model_state_dict'])
        model.eval()
        model.to(device)
        
        # Load tokenizer
        tokenizer = AutoTokenizer.from_pretrained(config['model_name'])
        
        logger.info("✅ Sentiment model loaded successfully!")
        return model, tokenizer, device
        
    except Exception as e:
        logger.error(f"❌ Error loading sentiment model: {e}")
        return None, None, None

def infer_sentiment(vietnamese_sentence, model, tokenizer, device):
    """Infer sentiment for a Vietnamese sentence"""
    if not isinstance(vietnamese_sentence, str):
        raise TypeError("Input must be a string")
    
    if len(vietnamese_sentence.strip()) == 0:
        raise ValueError("Input sentence cannot be empty")
    
    if model is None or tokenizer is None:
        raise RuntimeError("Model not loaded")
    
    try:
        with torch.no_grad():
            # Tokenize the sentence
            encoded = tokenizer(
                vietnamese_sentence,
                truncation=True,
                padding='max_length',
                max_length=128,
                return_tensors='pt'
            ).to(device)
            
            # Get prediction
            score = model(encoded['input_ids'], encoded['attention_mask'])
            
            return float(score.item())
            
    except Exception as e:
        logger.error(f"❌ Error during sentiment inference: {e}")
        raise

# ===== NER FUNCTIONS =====
def extract_organization_names(text, ner_pipeline):
    """Processes text with the NER pipeline and returns a list of organization names."""
    if len(text) > 512:
        text = text[:512]

    ner_results = ner_pipeline(text)
    organization_names = []
    for entity in ner_results:
        if "ORG" in entity['entity_group'].upper():
            organization_names.append(entity['word'])
    return organization_names

# ===== MAIN PROCESSING FUNCTION =====
def process_esg_files_working(texts: str, filename: str, sentiment_model, sentiment_tokenizer, device, ner_pipeline, company_esg_dict):
    """Process ESG content from text and return feature dataframe"""
    all_results = []
    features = {
        'filename': filename,
        
        # Environmental features
        'pos_env_climate_action': 0, 'neg_env_climate_action': 0,
        'pos_env_energy_transition': 0, 'neg_env_energy_transition': 0,
        'pos_env_water_stewardship': 0, 'neg_env_water_stewardship': 0,
        'pos_env_biodiversity_nature': 0, 'neg_env_biodiversity_nature': 0,
        'pos_env_pollution_prevention': 0, 'neg_env_pollution_prevention': 0,
        'pos_env_circular_economy': 0, 'neg_env_circular_economy': 0,
        'pos_env_sustainable_practices': 0, 'neg_env_sustainable_practices': 0,
        
        # Social features
        'pos_social_diversity_inclusion': 0, 'neg_social_diversity_inclusion': 0,
        'pos_social_workforce_development': 0, 'neg_social_workforce_development': 0,
        'pos_social_health_safety': 0, 'neg_social_health_safety': 0,
        'pos_social_human_rights': 0, 'neg_social_human_rights': 0,
        'pos_social_community_engagement': 0, 'neg_social_community_engagement': 0,
        'pos_social_customer_stakeholder': 0, 'neg_social_customer_stakeholder': 0,
        'pos_social_financial_inclusion': 0, 'neg_social_financial_inclusion': 0,
        
        # Governance features
        'pos_gov_corporate_governance': 0, 'neg_gov_corporate_governance': 0,
        'pos_gov_ethics_integrity': 0, 'neg_gov_ethics_integrity': 0,
        'pos_gov_transparency_disclosure': 0, 'neg_gov_transparency_disclosure': 0,
        'pos_gov_risk_management': 0, 'neg_gov_risk_management': 0,
        'pos_gov_compliance_legal': 0, 'neg_gov_compliance_legal': 0,
        'pos_gov_stakeholder_relations': 0, 'neg_gov_stakeholder_relations': 0,
        'pos_gov_innovation_technology': 0, 'neg_gov_innovation_technology': 0,
        'pos_gov_cybersecurity_data': 0, 'neg_gov_cybersecurity_data': 0,
    }
    
    try:
        sentences = re.split(r'[.!?]+', texts)
        features['total_sentences'] = len(sentences)
        features['total_words'] = len(texts.split())
        features['NER_pos'] = 0
        features['NER_neg'] = 0

        esg_sentences = []
        esg_count = 0
        pos_count = 0
        neg_count = 0
        
        for i, sentence in enumerate(sentences):
            sentence = sentence.strip()
            if len(sentence) < 10:
                continue
            
            sentence_lower = sentence.lower()
            
            # Find ESG keywords
            found_keywords = []
            for keyword in all_esg_keywords_lower:
                if keyword in sentence_lower:
                    found_keywords.append(keyword)
            
            if found_keywords:
                esg_count += 1
                
                # Find categories and subcategories
                categories_found = set()
                subcategories_found = set()
                
                for category, subcategories in esg_keywords.items():
                    for subcategory, keywords in subcategories.items():
                        for keyword in keywords:
                            if keyword.lower() in sentence_lower:
                                categories_found.add(category)
                                subcategories_found.add(subcategory)
                
                # Limit sentence length for sentiment analysis
                if len(sentence.split()) > 50:
                    sentence = ' '.join(sentence.split()[:50])
                
                # Sentiment analysis
                sentiment_score = infer_sentiment(sentence, sentiment_model, sentiment_tokenizer, device)
                sentiment_label = 'neutral'
                
                if sentiment_score >= 0.7:
                    sentiment_label = 'positive'
                elif sentiment_score < 0.5:
                    sentiment_label = 'negative'

                # NER analysis
                name_list = extract_organization_names(sentence, ner_pipeline)
                for name in name_list:
                    if name.lower() in company_esg_dict:
                        point = company_esg_dict[name.lower()]
                        if point < 0:
                            features['NER_neg'] += abs(point)
                        else:
                            features['NER_pos'] += abs(point)

                confidence = sentiment_score if sentiment_label == 'positive' else (1 - sentiment_score)
                
                # Count features based on sentiment and subcategory
                if sentiment_label == 'positive':
                    pos_count += 1
                    for subcategory in subcategories_found:
                        # Map subcategory to feature name and increment
                        feature_key = f'pos_{category.lower()}_{subcategory}' if category in ['Environmental'] else f'pos_{category.lower().replace("governance", "gov")}_{subcategory}'
                        if category == 'Environmental':
                            feature_key = f'pos_env_{subcategory}'
                        elif category == 'Social':
                            feature_key = f'pos_social_{subcategory}'
                        elif category == 'Governance':
                            feature_key = f'pos_gov_{subcategory}'
                        
                        if feature_key in features:
                            features[feature_key] += 1
                            
                elif sentiment_label == 'negative':
                    neg_count += 1
                    for subcategory in subcategories_found:
                        # Map subcategory to feature name and increment
                        if category == 'Environmental':
                            feature_key = f'neg_env_{subcategory}'
                        elif category == 'Social':
                            feature_key = f'neg_social_{subcategory}'
                        elif category == 'Governance':
                            feature_key = f'neg_gov_{subcategory}'
                        
                        if feature_key in features:
                            features[feature_key] += 1
        
        # Calculate aggregated features
        env_pos = sum([features[f'pos_env_{sub}'] for sub in ['climate_action', 'energy_transition', 'water_stewardship', 'biodiversity_nature', 'pollution_prevention', 'circular_economy', 'sustainable_practices']])
        env_neg = sum([features[f'neg_env_{sub}'] for sub in ['climate_action', 'energy_transition', 'water_stewardship', 'biodiversity_nature', 'pollution_prevention', 'circular_economy', 'sustainable_practices']])
        social_pos = sum([features[f'pos_social_{sub}'] for sub in ['diversity_inclusion', 'workforce_development', 'health_safety', 'human_rights', 'community_engagement', 'customer_stakeholder', 'financial_inclusion']])
        social_neg = sum([features[f'neg_social_{sub}'] for sub in ['diversity_inclusion', 'workforce_development', 'health_safety', 'human_rights', 'community_engagement', 'customer_stakeholder', 'financial_inclusion']])
        gov_pos = sum([features[f'pos_gov_{sub}'] for sub in ['corporate_governance', 'ethics_integrity', 'transparency_disclosure', 'risk_management', 'compliance_legal', 'stakeholder_relations', 'innovation_technology', 'cybersecurity_data']])
        gov_neg = sum([features[f'neg_gov_{sub}'] for sub in ['corporate_governance', 'ethics_integrity', 'transparency_disclosure', 'risk_management', 'compliance_legal', 'stakeholder_relations', 'innovation_technology', 'cybersecurity_data']])
        
        # Add aggregated features
        total_mentions = env_pos + env_neg + social_pos + social_neg + gov_pos + gov_neg
        features.update({
            'total_pos_environmental': env_pos,
            'total_neg_environmental': env_neg,
            'total_pos_social': social_pos,
            'total_neg_social': social_neg,
            'total_pos_governance': gov_pos,
            'total_neg_governance': gov_neg,
            'total_environmental_mentions': env_pos + env_neg,
            'total_social_mentions': social_pos + social_neg,
            'total_governance_mentions': gov_pos + gov_neg,
            'total_esg_mentions': total_mentions,
            'esg_pos_ratio': (env_pos + social_pos + gov_pos) / max(total_mentions, 1),
            'esg_neg_ratio': (env_neg + social_neg + gov_neg) / max(total_mentions, 1),
        })
        
        all_results.append(features)
        
    except Exception as e:
        logger.error(f"Error processing ESG features: {e}")
        import traceback
        traceback.print_exc()
        raise

    # Create final dataframe
    df_all_files = pd.DataFrame(all_results) if all_results else None
    
    if df_all_files is not None:
        logger.info("✅ ESG features processed successfully!")
    
    return df_all_files

def assign_cluster(df_new, feature_cols, cluster_centroids, scaler):
    """Assign cluster based on similarity to centroids"""
    df_new_scaled = scaler.transform(df_new[feature_cols])
    
    min_dist = float('inf')
    assigned_cluster = None
    
    for cluster, centroid in cluster_centroids.items():
        centroid_scaled = scaler.transform(centroid.values.reshape(1, -1))
        dist = np.linalg.norm(df_new_scaled - centroid_scaled)
        
        if dist < min_dist:
            min_dist = dist
            assigned_cluster = cluster
    
    return assigned_cluster

def infer_esg_scores(df, model_path='./'):
    """Inference function to predict E, S, G scores from input dataframe"""
    logger.info("=== ESG SCORE INFERENCE ===")
    logger.info(f"Input data shape: {df.shape}")
    
    # Load saved models and preprocessing objects
    try:
        e_model = joblib.load(f'{model_path}xgboost_e_score_model.pkl')
        s_model = joblib.load(f'{model_path}xgboost_s_score_model.pkl')
        g_model = joblib.load(f'{model_path}xgboost_g_score_model.pkl')
        scaler = joblib.load(f'{model_path}xgboost_scaler.pkl')
        label_encoders = joblib.load(f'{model_path}xgboost_encoders.pkl')
        feature_names = joblib.load(f'{model_path}xgboost_features.pkl')
        
        logger.info("Models loaded successfully!")
        
    except FileNotFoundError as e:
        logger.error(f"Error loading models: {e}")
        raise HTTPException(status_code=500, detail="ESG scoring models not found")
    
    # Prepare input data
    X = df.copy()
    
    # Remove non-feature columns if they exist
    exclude_cols = ['company_name', 'symbol', 'e_score', 's_score', 'g_score']
    for col in exclude_cols:
        if col in X.columns:
            X = X.drop(columns=[col])
    
    # Handle categorical variables using saved encoders
    for col, encoder in label_encoders.items():
        if col in X.columns:
            try:
                X[col] = encoder.transform(X[col].astype(str))
            except ValueError:
                logger.warning(f"Unseen categories in column '{col}', using most frequent class")
                X[col] = X[col].astype(str)
                known_classes = set(encoder.classes_)
                X[col] = X[col].apply(lambda x: x if x in known_classes else encoder.classes_[0])
                X[col] = encoder.transform(X[col])
    
    # Ensure we have all required features
    missing_features = set(feature_names) - set(X.columns)
    if missing_features:
        logger.warning(f"Missing features: {missing_features}")
        for feature in missing_features:
            X[feature] = 0
    
    # Select and reorder features to match training
    X = X[feature_names]
    
    # Handle missing values
    X = X.fillna(X.median())
    X = X.fillna(0)
    
    logger.info(f"Processed features shape: {X.shape}")
    
    # Scale features
    X_scaled = scaler.transform(X)
    
    # Make predictions
    e_scores = e_model.predict(X_scaled)
    s_scores = s_model.predict(X_scaled)
    g_scores = g_model.predict(X_scaled)
    
    # Create results dataframe
    results_df = pd.DataFrame({
        'e_score': e_scores,
        's_score': s_scores,
        'g_score': g_scores
    })
    
    logger.info("=== INFERENCE COMPLETED ===")
    return results_df

# ===== GLOBAL VARIABLES =====
sentiment_model = None
sentiment_tokenizer = None
device = None
ner_pipeline = None
company_esg_dict = {}
df_train = None
feature_cols = None
cluster_centroids = {}
scaler = None

# ===== STARTUP EVENT =====
@app.on_event("startup")
async def startup_event():
    """Initialize models and data on startup"""
    global sentiment_model, sentiment_tokenizer, device, ner_pipeline, company_esg_dict
    global df_train, feature_cols, cluster_centroids, scaler
    
    try:
        logger.info("🚀 Loading models...")
        
        # Load sentiment model
        sentiment_model, sentiment_tokenizer, device = load_sentiment_model()
        if sentiment_model is None:
            raise Exception("Failed to load sentiment model")
        
        # Load NER model
        model_name = "NlpHUST/ner-vietnamese-electra-base"
        tokenizer_ner = AutoTokenizer.from_pretrained(model_name)
        model_ner = AutoModelForTokenClassification.from_pretrained(model_name)
        ner_pipeline = pipeline("ner", model=model_ner, tokenizer=tokenizer_ner, device='cpu', grouped_entities=True)
        
        # Load company ESG data
        if os.path.exists('company_esg.csv'):
            df = pd.read_csv('company_esg.csv')
            
            def clean_company_name(name):
                prefixes = ['Công ty CP', 'Công ty Cổ phần', 'Công ty TNHH', 'Tập đoàn', 'Ngân hàng TMCP', 'Ngân hàng', 'Công ty']
                prefixes.sort(key=len, reverse=True)
                for prefix in prefixes:
                    if name.startswith(prefix):
                        name = name[len(prefix):].strip()
                        break
                return name
            
            df['company_name'] = df['company_name'].apply(clean_company_name)
            
            company_esg_dict = {}
            for index, row in df.iterrows():
                company_esg_dict[row['company_name'].lower()] = row[' esg_score'] - 2.5
        
        # Load training data for clustering
        if os.path.exists('esg_features_with_ner_scores.csv'):
            df_train = pd.read_csv('esg_features_with_ner_scores.csv')
            feature_cols = [col for col in df_train.columns if col not in 
                        ['filename', 'esg_tier', 'esg_cluster', 'e_score', 's_score', 'g_score']]
            
            # Calculate cluster centroids
            cluster_centroids = {}
            for cluster in df_train['esg_cluster'].unique():
                cluster_data = df_train[df_train['esg_cluster'] == cluster]
                cluster_centroids[cluster] = cluster_data[feature_cols].mean()
            
            # Initialize scaler
            scaler = StandardScaler()
            scaler.fit(df_train[feature_cols])
        
        logger.info("✅ All models loaded successfully!")
        
    except Exception as e:
        logger.error(f"❌ Error loading models: {e}")
        raise e

# ===== API ENDPOINTS =====
@app.get("/", response_model=Dict[str, str])
async def root():
    return {"message": "ESG Analysis API is running", "version": "1.0.0"}

@app.get("/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="healthy",
        models_loaded=sentiment_model is not None and ner_pipeline is not None,
        message="API is operational",
        version="1.0.0"
    )

@app.post("/analyze-esg", response_model=ESGAnalysisResponse)
async def analyze_esg(request: ESGAnalysisRequest):
    """Analyze ESG content from PDF file via URL (Supabase, Cloudinary, or AWS S3)"""
    temp_file_path = None
    
    try:
        logger.info(f"Processing ESG analysis for: {request.filename}")
        
        # Download PDF from URL
        temp_file_path = download_pdf_from_url(request.file_url)
        
        # Extract text from PDF
        extracted_text = pdf_to_text(temp_file_path)
        
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="No text could be extracted from the PDF")
        
        # Process ESG features
        df_result = process_esg_files_working(
            extracted_text, 
            request.filename, 
            sentiment_model, 
            sentiment_tokenizer, 
            device, 
            ner_pipeline, 
            company_esg_dict
        )
        
        if df_result is None or df_result.empty:
            raise HTTPException(status_code=500, detail="Failed to process ESG features")
        
        # Assign cluster
        assigned_cluster = assign_cluster(df_result, feature_cols, cluster_centroids, scaler)
        df_result['esg_cluster'] = assigned_cluster
        
        # Infer ESG scores
        inferred_scores = infer_esg_scores(df_result, model_path='./')
        
        if inferred_scores is None or inferred_scores.empty:
            raise HTTPException(status_code=500, detail="Failed to infer ESG scores")
        
        # Extract results
        row = df_result.iloc[0]
        scores_row = inferred_scores.iloc[0]
        
        response = ESGAnalysisResponse(
            filename=request.filename,
            company_name=request.company_name,
            esg_cluster=str(assigned_cluster),
            scores=ESGScore(
                e_score=round(float(scores_row['e_score']), 2),
                s_score=round(float(scores_row['s_score']), 2),
                g_score=round(float(scores_row['g_score']), 2)
            ),
            metrics={
                'total_esg_mentions': int(row.get('total_esg_mentions', 0)),
                'total_environmental_mentions': int(row.get('total_environmental_mentions', 0)),
                'total_social_mentions': int(row.get('total_social_mentions', 0)),
                'total_governance_mentions': int(row.get('total_governance_mentions', 0)),
                'total_sentences': int(row.get('total_sentences', 0)),
                'total_words': int(row.get('total_words', 0))
            },
            analysis_metadata={
                'esg_pos_ratio': round(float(row.get('esg_pos_ratio', 0)), 3),
                'esg_neg_ratio': round(float(row.get('esg_neg_ratio', 0)), 3),
                'ner_pos': int(row.get('NER_pos', 0)),
                'ner_neg': int(row.get('NER_neg', 0))
            },
            success=True,
            message="ESG analysis completed successfully",
            processed_at=datetime.now()
        )
        
        logger.info(f"✅ ESG analysis completed for {request.filename}")
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Internal server error: {e}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
    finally:
        # Clean up temporary file
        if temp_file_path and os.path.exists(temp_file_path):
            try:
                os.unlink(temp_file_path)
                logger.info(f"🗑️ Cleaned up temporary file: {temp_file_path}")
            except:
                pass

# ===== MAIN FUNCTION FOR RUNNING WITH UVICORN =====
if __name__ == "__main__":
    uvicorn.run(
        "app:app",  # app:app means module_name:variable_name
        host="0.0.0.0",
        port=8000,
        reload=True,  # Set to False in production
        log_level="info"
    )