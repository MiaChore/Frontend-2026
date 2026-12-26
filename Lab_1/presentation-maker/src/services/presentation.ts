// src/services/presentation.ts
import type { RecordModel } from 'pocketbase';
import pb, { execute } from '../lib/pocketbase.js';
import { PresentationSchema, type Presentation } from '../schemas/presentation.js';
import { validatePresentation } from '../utils/validate.js';

const presentations = pb.collection('presentations');

function parsePresentation(record: RecordModel): Presentation {
	const data = typeof record.data === 'string' ? JSON.parse(record.data) : record.data;
	return PresentationSchema.parse({ ...data, id: record.id, name: record.name });
}

// Получить список презентаций текущего пользователя
async function getPresentations(): Promise<Presentation[]> {
	const records = await execute(presentations.getFullList({
		sort: '-updated',
		filter: pb.filter('user_id = {:userId}', { userId: pb.authStore.record?.id }),
	}));
	return records.map(parsePresentation);
}

// Получить одну презентацию
async function getPresentation(id: string): Promise<Presentation> {
	return parsePresentation(await execute(presentations.getOne(id)));
}

async function savePresentation(presentation: Presentation, create = false) {
	// Валидация через Zod
	const result = validatePresentation(presentation);
	if (!result.ok) throw new Error(result.errors.join('\n'));
	const record = { name: result.data.name, data: result.data };
	const saved = create
		? await execute(presentations.create({ ...record, user_id: pb.authStore.record?.id }))
		: await execute(presentations.update(presentation.id, record));
	return parsePresentation(saved);
}

// Удалить презентацию
async function deletePresentation(id: string) {
	await execute(presentations.delete(id));
}

export { getPresentations, getPresentation, savePresentation, deletePresentation };
