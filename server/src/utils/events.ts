import { EventEmitter } from 'node:events';
/** 'content' fires whenever something public changes; the page cache listens to it. */
export const bus = new EventEmitter();
export const contentChanged = () => bus.emit('content');
