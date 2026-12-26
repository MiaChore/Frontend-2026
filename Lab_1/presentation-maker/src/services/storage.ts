// src/services/storage.ts
import pb, { execute } from '../lib/pocketbase.js';

// Загрузка изображения слайда (PocketBase)
async function uploadSlideImage(file: File): Promise<string> {
	if (file.size > 5 * 1024 * 1024) throw new Error('Изображение должно быть не больше 5 МБ');
	const formData = new FormData();
	formData.append('file', file);
	formData.append('user_id', pb.authStore.record!.id);
	const record = await execute(pb.collection('images').create(formData, { requestKey: null }));
	return pb.files.getURL(record, record.file);
}

// Загрузить thumbnail
async function uploadThumbnail(presentationId: string, file: File) {
	const formData = new FormData();
	formData.append('thumbnail', file);
	const record = await execute(pb.collection('presentations').update(presentationId, formData));
	return pb.files.getURL(record, record.thumbnail);
}

async function importImage(url: string) {
	if (!url.startsWith('data:image/')) return url;
	const blob = await (await fetch(url)).blob();
	return uploadSlideImage(new File([blob], 'image', { type: blob.type }));
}

export { uploadSlideImage, uploadThumbnail, importImage };
