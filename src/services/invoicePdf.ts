import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { COMPANY_LOGO_DATA_URI } from '../../assets/companyLogoBase64';
import { COMPANY } from '../constants/company';
import { escHtml, formatToday } from '../utils/format';

export interface InvoicePdfParams {
  party: string;
  product: string;
  qty: number;
  rate: number;
  gst: number;
  base: number;
  tax: number;
  total: number;
  invoiceNo: string;
  invoiceDate: string;
  poNo: string;
  poDate: string;
}

export async function generateAndShareInvoicePdf(params: InvoicePdfParams): Promise<string | null> {
  const html = `<html>
    <body style="font-family:Arial,sans-serif;padding:28px;color:#18251D">
      <table width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;border:1px solid #B9C7BD">
        <tr>
          <td width="56%" valign="top" style="border-right:1px solid #B9C7BD;padding:12px">
            <img src="${COMPANY_LOGO_DATA_URI}" style="height:56px;max-width:220px;object-fit:contain;margin-bottom:6px" /><br/>
            <strong style="font-size:16px">${escHtml(COMPANY.name)}</strong><br/>
            <span style="font-size:12px;line-height:1.5">
              ${escHtml(COMPANY.addressLine1)}<br/>
              ${escHtml(COMPANY.addressLine2)}<br/>
              Ph. No.: ${escHtml(COMPANY.phone)}<br/>
              <strong>GST: ${escHtml(COMPANY.gst)}</strong>
            </span>
          </td>
          <td width="44%" valign="top" style="padding:0">
            <table width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:12px">
              <tr>
                <td style="border-bottom:1px solid #B9C7BD;border-right:1px solid #B9C7BD">
                  <div style="color:#45534A;font-size:11px">D.C / Invoice No.</div>
                  <strong>${escHtml(params.invoiceNo.trim() || '-')}</strong>
                </td>
                <td style="border-bottom:1px solid #B9C7BD">
                  <div style="color:#45534A;font-size:11px">Dated:</div>
                  <strong>${escHtml(params.invoiceDate.trim() || formatToday())}</strong>
                </td>
              </tr>
              <tr>
                <td style="border-right:1px solid #B9C7BD">
                  <div style="color:#45534A;font-size:11px">Purchase Order No.</div>
                  <strong>${escHtml(params.poNo.trim() || '-')}</strong>
                </td>
                <td>
                  <div style="color:#45534A;font-size:11px">Dated:</div>
                  <strong>${escHtml(params.poDate.trim() || '-')}</strong>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
      <h2 style="text-align:center;margin:18px 0 10px">TAX INVOICE</h2>
      <p style="font-size:13px"><strong>Party:</strong> ${escHtml(params.party.trim())}</p>
      <table width="100%" border="1" cellpadding="8" style="border-collapse:collapse;border-color:#B9C7BD;font-size:13px">
        <tr style="background:#F5F7F5">
          <th align="left">Product</th>
          <th align="right">Qty</th>
          <th align="right">Rate</th>
          <th align="right">GST</th>
          <th align="right">Total</th>
        </tr>
        <tr>
          <td>${escHtml(params.product)}</td>
          <td align="right">${params.qty}</td>
          <td align="right">₹${params.rate.toFixed(2)}</td>
          <td align="right">${params.gst}%</td>
          <td align="right">₹${params.total.toFixed(2)}</td>
        </tr>
      </table>
      <h3 style="text-align:right;margin-top:16px">
        Taxable: ₹${params.base.toFixed(2)}<br/>
        GST: ₹${params.tax.toFixed(2)}<br/>
        Grand Total: ₹${params.total.toFixed(2)}
      </h3>
    </body>
  </html>`;

  const file = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri);
    return null;
  }
  return file.uri;
}
