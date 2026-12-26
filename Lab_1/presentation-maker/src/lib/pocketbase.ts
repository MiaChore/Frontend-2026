// src/lib/pocketbase.ts
import PocketBase, { ClientResponseError } from 'pocketbase';

const pb = new PocketBase('http://127.0.0.1:8090');

async function execute<T>(operation: Promise<T>): Promise<T> {
	try {
		return await operation;
	} catch (error) {
		if (!(error instanceof ClientResponseError)) throw error;
		if (error.status === 401) {
			pb.authStore.clear();
			window.location.replace('/login');
		}
		if (!error.status) throw new Error('Сервер PocketBase недоступен');
		if (error.status === 404) throw new Error('Запись не найдена или нет доступа');
		if (error.response.data?.email?.code === 'validation_not_unique') throw new Error('Эта почта уже зарегистрирована');
		if (error.url.includes('auth-with-password')) throw new Error('Неверная почта или пароль');
		throw new Error('Не удалось выполнить запрос. Проверьте данные и повторите попытку.');
	}
}

export { execute };
export default pb;
