ALTER TABLE schedule_slots
  ADD COLUMN task_id INT NULL AFTER material_id,
  ADD CONSTRAINT fk_schedule_slots_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
  ADD INDEX idx_schedule_slots_task (task_id);

UPDATE schedule_slots ss
JOIN tasks t ON t.id=ss.material_id
SET ss.task_id=ss.material_id
WHERE ss.task_id IS NULL;
