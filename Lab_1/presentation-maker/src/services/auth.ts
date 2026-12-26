// src/services/auth.ts
import pb, { execute } from '../lib/pocketbase.js';
import type { AuthModel } from 'pocketbase';

// Регистрация нового пользователя
async function register(email: string, password: string, passwordConfirm: string) {
	await execute(pb.collection('users').create({ email, password, passwordConfirm }));
	return login(email, password);
}

// Логин
function login(email: string, password: string) {
	return execute(pb.collection('users').authWithPassword(email, password));
}

// Выход
function logout() {
	pb.authStore.clear();
}

// Получение текущего пользователя
function getAuth(): AuthModel {
	return pb.authStore.isValid ? pb.authStore.record : null;
}

// Проверка авторизации
function isAuthenticated() {
	return !!getAuth();
}

export { register, login, logout, getAuth, isAuthenticated };
