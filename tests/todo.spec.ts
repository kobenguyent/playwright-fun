import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/todo-page';

const TODO_ITEMS = [
  'buy some cheese',
  'feed the cat',
  'book a doctors appointment',
];

test.describe('Todo App', () => {
  let todoPage: TodoPage;

  test.beforeEach(async ({ page }) => {
    todoPage = new TodoPage(page);
    await todoPage.goto();
  });

  test.describe('Adding todos', () => {
    test('should allow me to add todo items', async () => {
      await todoPage.addTodo(TODO_ITEMS[0]);
      await expect(todoPage.todoLabels).toHaveText([TODO_ITEMS[0]]);

      await todoPage.addTodo(TODO_ITEMS[1]);
      await expect(todoPage.todoLabels).toHaveText([TODO_ITEMS[0], TODO_ITEMS[1]]);

      await todoPage.checkNumberOfTodosInLocalStorage(2);
    });

    test('should clear the input field after adding a todo', async () => {
      await todoPage.addTodo(TODO_ITEMS[0]);
      await expect(todoPage.newTodoInput).toBeEmpty();
      await todoPage.checkNumberOfTodosInLocalStorage(1);
    });

    test('should show the footer and main section once a todo is added', async () => {
      await todoPage.addTodo(TODO_ITEMS[0]);
      await expect(todoPage.mainSection).toBeVisible();
      await expect(todoPage.footerSection).toBeVisible();
    });
  });

  test.describe('Completing todos', () => {
    test.beforeEach(async () => {
      await todoPage.addTodos(TODO_ITEMS);
      await todoPage.checkNumberOfTodosInLocalStorage(3);
    });

    test('should allow me to mark all items as completed', async () => {
      await todoPage.toggleAllCheckbox.check();
      await expect(todoPage.todoItems).toHaveClass(['completed', 'completed', 'completed']);
      await todoPage.checkNumberOfCompletedTodosInLocalStorage(3);
    });

    test('should allow me to mark an individual item as complete', async () => {
      await todoPage.toggleTodoAt(0);
      await expect(todoPage.todoItemAt(0)).toHaveClass('completed');
      await expect(todoPage.todoItemAt(1)).not.toHaveClass('completed');
    });

    test('should allow me to un-mark a completed item', async () => {
      await todoPage.toggleTodoAt(0);
      await expect(todoPage.todoItemAt(0)).toHaveClass('completed');

      await todoPage.uncheckTodoAt(0);
      await expect(todoPage.todoItemAt(0)).not.toHaveClass('completed');
    });
  });

  test.describe('Editing todos', () => {
    test.beforeEach(async () => {
      await todoPage.addTodos(TODO_ITEMS);
      await todoPage.checkNumberOfTodosInLocalStorage(3);
    });

    test('should allow me to edit an item', async () => {
      await todoPage.editTodoAt(1, 'buy some sausages');
      await expect(todoPage.todoItems).toHaveText([
        TODO_ITEMS[0],
        'buy some sausages',
        TODO_ITEMS[2],
      ]);
      await todoPage.checkTodoInLocalStorage('buy some sausages');
    });

    test('should remove the item when edited with an empty string', async () => {
      await todoPage.editTodoAt(1, '');
      await expect(todoPage.todoItems).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
    });
  });

  test.describe('Filtering todos', () => {
    test.beforeEach(async () => {
      await todoPage.addTodos(TODO_ITEMS);
      await todoPage.checkTodoInLocalStorage(TODO_ITEMS[0]);
    });

    test('should show active items when Active filter is selected', async () => {
      await todoPage.toggleTodoAt(1);
      await todoPage.filterActive.click();
      await expect(todoPage.todoItems).toHaveCount(2);
      await expect(todoPage.todoItems).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
    });

    test('should show completed items when Completed filter is selected', async () => {
      await todoPage.toggleTodoAt(1);
      await todoPage.filterCompleted.click();
      await expect(todoPage.todoItems).toHaveCount(1);
    });

    test('should show all items when All filter is selected', async () => {
      await todoPage.toggleTodoAt(1);
      await todoPage.filterActive.click();
      await todoPage.filterCompleted.click();
      await todoPage.filterAll.click();
      await expect(todoPage.todoItems).toHaveCount(3);
    });

    test('should highlight the currently applied filter', async () => {
      await expect(todoPage.filterAll).toHaveClass('selected');
      await todoPage.filterActive.click();
      await expect(todoPage.filterActive).toHaveClass('selected');
      await todoPage.filterCompleted.click();
      await expect(todoPage.filterCompleted).toHaveClass('selected');
    });
  });

  test.describe('Clear completed', () => {
    test.beforeEach(async () => {
      await todoPage.addTodos(TODO_ITEMS);
    });

    test('should remove completed items when clicked', async () => {
      await todoPage.toggleTodoAt(1);
      await todoPage.clearCompletedButton.click();
      await expect(todoPage.todoItems).toHaveCount(2);
      await expect(todoPage.todoItems).toHaveText([TODO_ITEMS[0], TODO_ITEMS[2]]);
    });

    test('should be hidden when there are no completed items', async () => {
      await todoPage.toggleTodoAt(0);
      await todoPage.clearCompletedButton.click();
      await expect(todoPage.clearCompletedButton).toBeHidden();
    });
  });

  test.describe('Counter', () => {
    test('should display the current number of todo items', async () => {
      await todoPage.addTodo(TODO_ITEMS[0]);
      await expect(todoPage.todoCount).toContainText('1');

      await todoPage.addTodo(TODO_ITEMS[1]);
      await expect(todoPage.todoCount).toContainText('2');

      await todoPage.checkNumberOfTodosInLocalStorage(2);
    });
  });
});
