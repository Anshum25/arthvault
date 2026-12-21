import BRAND from "../../config/brand";
import React from 'react';
import '../../css/Footer/Footer.css';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LocalPhoneOutlinedIcon from '@mui/icons-material/LocalPhoneOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';

function Footer() {
    return (
        <div className='swift-footer'>
            <p className='copyright-text'>All rights reserved{BRAND.COMPANY_LEGAL_NAME ? ` Copyright @ ${BRAND.COMPANY_LEGAL_NAME}` : ''}</p>
            <div className='swift-social'>
                {BRAND.SUPPORT_EMAIL && <a target="_blank" rel="noreferrer" href={`mailto:${BRAND.SUPPORT_EMAIL}`}><EmailOutlinedIcon style={{ fontSize: '20px', color: '#CCCCCC' }} /></a>}
                {BRAND.WHATSAPP_NUMBER && <a target="_blank" rel="noreferrer" href={`https://api.whatsapp.com/send?phone=+${BRAND.WHATSAPP_NUMBER}`}><WhatsAppIcon style={{ fontSize: '20px', color: '#CCCCCC' }} /></a>}
                {BRAND.HELP_URL && <a target="_blank" rel="noreferrer" href={BRAND.HELP_URL}><HelpOutlineOutlinedIcon style={{ fontSize: '20px', color: '#CCCCCC' }} /></a>}

            </div>
        </div>
    )
}

export default Footer;
