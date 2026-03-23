import type { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the TodoMVC application.
 * Encapsulates all locators and interactions so tests stay focused on
 * behaviour rather than implementation details.
 */
export class TodoPage {
  readonly page: Page;

  // Locators
  readonly newTodoInput: Locator;
  readonly todoItems: Locator;
  readonly todoLabels: Locator;
  readonly toggleAllCheckbox: Locator;
  readonly todoCount: Locator;
  readonly clearCompletedButton: Locator;
  readonly filterAll: Locator;
  readonly filterActive: Locator;
  readonly filterCompleted: Locator;
  readonly mainSection: Locator;
  readonly footerSection: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTodoInput = page.getByPlaceholder('What needs to be done?');
    this.todoItems = page.locator('.todo-list li');
    this.todoLabels = page.locator('.view label');
    this.toggleAllCheckbox = page.locator('.toggle-all');
    this.todoCount = page.locator('.todo-count');
    this.clearCompletedButton = page.getByRole('button', { name: 'Clear completed' });
    this.filterAll = page.getByRole('link', { name: 'All' });
    this.filterActive = page.getByRole('link', { name: 'Active' });
    this.filterCompleted = page.getByRole('link', { name: 'Completed' });
    this.mainSection = page.locator('.main');
    this.footerSection = page.locator('.footer');
  }

  async goto() {
    await this.page.goto('https://demo.playwright.dev/todomvc');
  }

  async addTodo(text: string) {
    await this.newTodoInput.fill(text);
    await this.newTodoInput.press('Enter');
  }

  async addTodos(items: string[]) {
    for (const item of items) {
      await this.addTodo(item);
    }
  }

  todoItemAt(index: number): Locator {
    return this.todoItems.nth(index);
  }

  async toggleTodoAt(index: number) {
    await this.todoItemAt(index).locator('.toggle').check();
  }

  async uncheckTodoAt(index: number) {
    await this.todoItemAt(index).locator('.toggle').uncheck();
  }

  async editTodoAt(index: number, newText: string) {
    const item = this.todoItemAt(index);
    await item.dblclick();
    await item.locator('.edit').fill(newText);
    await item.locator('.edit').press('Enter');
  }

  async checkNumberOfTodosInLocalStorage(expected: number) {
    return await this.page.waitForFunction(e => {
      return JSON.parse(localStorage['react-todos']).length === e;
    }, expected);
  }

  async checkNumberOfCompletedTodosInLocalStorage(expected: number) {
    return await this.page.waitForFunction(e => {
      return JSON.parse(localStorage['react-todos']).filter((todo: any) => todo.completed).length === e;
    }, expected);
  }

  async checkTodoInLocalStorage(title: string) {
    return await this.page.waitForFunction(t => {
      return JSON.parse(localStorage['react-todos']).map((todo: any) => todo.title).includes(t);
    }, title);
  }
}
