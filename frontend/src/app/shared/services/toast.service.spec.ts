import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToastService],
    });
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a success toast', () => {
    service.success('Success Title', 'Success Message');

    service.toasts$.subscribe((toasts) => {
      expect(toasts.length).toBe(1);
      expect(toasts[0].type).toBe('success');
      expect(toasts[0].title).toBe('Success Title');
      expect(toasts[0].message).toBe('Success Message');
    });
  });

  it('should add an error toast', () => {
    service.error('Error Title', 'Error Message');

    service.toasts$.subscribe((toasts) => {
      expect(toasts.length).toBe(1);
      expect(toasts[0].type).toBe('error');
      expect(toasts[0].title).toBe('Error Title');
      expect(toasts[0].message).toBe('Error Message');
    });
  });

  it('should add a warning toast', () => {
    service.warning('Warning Title', 'Warning Message');

    service.toasts$.subscribe((toasts) => {
      expect(toasts.length).toBe(1);
      expect(toasts[0].type).toBe('warning');
      expect(toasts[0].title).toBe('Warning Title');
      expect(toasts[0].message).toBe('Warning Message');
    });
  });

  it('should add an info toast', () => {
    service.info('Info Title', 'Info Message');

    service.toasts$.subscribe((toasts) => {
      expect(toasts.length).toBe(1);
      expect(toasts[0].type).toBe('info');
      expect(toasts[0].title).toBe('Info Title');
      expect(toasts[0].message).toBe('Info Message');
    });
  });

  it('should remove a specific toast', () => {
    service.success('Test', 'Test Message');

    let toastId: string;
    service.toasts$.subscribe((toasts) => {
      if (toasts.length === 1) {
        toastId = toasts[0].id;
        service.removeToast(toastId);
      }
    });

    service.toasts$.subscribe((toasts) => {
      if (toasts.length === 0) {
        expect(toastId).toBeDefined();
      }
    });
  });

  it('should clear all toasts', () => {
    service.success('Test 1', 'Message 1');
    service.error('Test 2', 'Message 2');
    service.clearAll();

    service.toasts$.subscribe((toasts) => {
      expect(toasts.length).toBe(0);
    });
  });
});
