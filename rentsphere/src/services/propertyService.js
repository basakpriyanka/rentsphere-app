import { api } from '../lib/api.js';

export async function fetchProperties(eq) {
  const [props, images] = await Promise.all([api.list('properties', { eq, order: ['created_at', false] }), api.list('property_images', { order: ['position', true] })]);
  return props.map((p) => ({ ...p, images: images.filter((i) => i.property_id === p.id) }));
}
export const isPublic = (p) => p.verification === 'verified' && !p.is_archived;

export async function saveProperty(values, files, existing) {
  const row = existing ? await api.update('properties', existing.id, values) : await api.insert('properties', values);
  let position = existing?.images.length || 0;
  for (const file of files) {
    const { url, path } = await api.upload('property-images', file);
    await api.insert('property_images', { property_id: row.id, url, storage_path: path, position: position++ });
  }
  return row;
}
export const deleteImage = (id) => api.remove('property_images', id);
export const removeProperty = (id) => api.rpc('remove_property', { p_id: id });
