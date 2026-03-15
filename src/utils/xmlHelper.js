import { XMLParser, XMLBuilder } from 'fast-xml-parser';

const parser = new XMLParser();
const builder = new XMLBuilder({ arrayNodeName: 'item' });

const handlers = {
    Date: (v) => v.toISOString(),

    Decimal: (v) => v.toString(), 
    Decimal2: (v) => v.toString(), 
    Buffer: (v) => v.toString('base64'), 
    Uint8Array: (v) => Buffer.from(v).toString('base64'), 
};
const sanitize = (data) => {
    if (Array.isArray(data)) return data.map(sanitize); 
    if (typeof data === 'bigint') return data.toString(); 

    if (data === null || typeof data !== 'object') return data; 
    const handler = handlers[data.constructor?.name]; 
    if (handler) return handler(data); 

    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, sanitize(v)])); 
};

export const xmlToObj = (xml) => {
    const result = parser.parse(xml);
    
    return result && result.item ? result.item : {};
   
};

export const objToXml = (data) => builder.build({ item: sanitize(data) });


export const sendXml = (res, status, data) =>
    res.status(status).set('Content-Type', 'application/xml').send(objToXml(data));
// Content-Type é definido como application/xml para indicar que a resposta é em formato XML.


/* No Postman:
*
* Body → raw → XML
* Header Content-Type: application/xml
*/