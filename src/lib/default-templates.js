export const DEFAULT_TEMPLATES = [
  {
    id: 'chula-nursing-2col',
    name: 'วารสารพยาบาลศาสตร์ จุฬาฯ (2 คอลัมน์)',
    fontSize: '14px',
    fontFamily: 'Sarabun',
    lineHeight: '1.5',
    marginTop: '2.5cm',
    marginBottom: '2.5cm',
    marginLeft: '2.5cm',
    marginRight: '2.0cm',
    columns: 2,
  },
  {
    id: 'chula-nursing-1col',
    name: 'วารสารพยาบาลศาสตร์ จุฬาฯ (1 คอลัมน์)',
    fontSize: '14px',
    fontFamily: 'Sarabun',
    lineHeight: '1.5',
    marginTop: '2.5cm',
    marginBottom: '2.5cm',
    marginLeft: '2.5cm',
    marginRight: '2.5cm',
    columns: 1,
  },
  {
    id: 'research-article-standard',
    name: 'บทความวิจัยมาตรฐาน (2 คอลัมน์)',
    fontSize: '12px',
    fontFamily: 'TH Sarabun New',
    lineHeight: '1.6',
    marginTop: '2.0cm',
    marginBottom: '2.0cm',
    marginLeft: '3.0cm',
    marginRight: '2.5cm',
    columns: 2,
  },
];

export function getTemplateById(id) {
  return DEFAULT_TEMPLATES.find((template) => template.id === id) ?? null;
}
