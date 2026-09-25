export const urlDecode = (string)=>{
    if (!string && string !== 0) return '';
    const str = String(string).trim();
    if (/^\d+$/.test(str)) {
        return str;
    }
    try {
        const base64Data = decodeURIComponent(str);
        const decodedBuffer = Buffer.from(base64Data, 'base64');
        const decoded = decodedBuffer.toString('utf8');
        if (decoded && decoded.trim() !== '') {
            return decoded;
        }
    } catch (e) {
        // fallback
    }
    return str;
}