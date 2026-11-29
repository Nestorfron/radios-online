export const categories = [
  'Todas', 'Pop', 'Rock', 'Noticias', 'Jazz', 'Electrónica',
  'Clásica', 'Latina', 'Tango', 'Deportes', 'Otros'
]
export function categoryFor(tags = '', name = '') {
  const value = `${tags} ${name}`.toLowerCase()
  if (/tango/.test(value)) return 'Tango'
  if (/jazz|blues/.test(value)) return 'Jazz'
  if (/classical|clásica|classic/.test(value)) return 'Clásica'
  if (/electronic|dance|techno|house/.test(value)) return 'Electrónica'
  if (/news|noticia|información/.test(value)) return 'Noticias'
  if (/sport|deporte|fútbol/.test(value)) return 'Deportes'
  if (/rock|metal|punk/.test(value)) return 'Rock'
  if (/pop/.test(value)) return 'Pop'
  if (/latin|latina|cumbia|salsa|reggaeton/.test(value)) return 'Latina'
  return 'Otros'
}