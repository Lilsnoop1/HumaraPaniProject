-- Function to notify PostgreSQL LISTEN channel
CREATE OR REPLACE FUNCTION notify_order_update()
RETURNS trigger AS $$
DECLARE
  payload JSON;
BEGIN
  -- New order that is pending
  IF (TG_OP = 'INSERT' AND NEW.delivered = false) THEN
    payload = json_build_object(
      'type', 'NEW_ORDER',
      'order', row_to_json(NEW)
    );
    PERFORM pg_notify('order_updates', payload::text);
    RETURN NEW;
  END IF;

  -- Update event
  IF (TG_OP = 'UPDATE') THEN
    -- Order changed from delivered=true → delivered=false (became pending)
    IF (OLD.delivered = true AND NEW.delivered = false) THEN
      payload = json_build_object(
        'type', 'NEW_ORDER',
        'order', row_to_json(NEW)
      );
      PERFORM pg_notify('order_updates', payload::text);
      RETURN NEW;
    END IF;

    -- Order changed from delivered=false → delivered=true (resolved)
    IF (OLD.delivered = false AND NEW.delivered = true) THEN
      payload = json_build_object(
        'type', 'ORDER_UPDATED',
        'order', row_to_json(NEW)
      );
      PERFORM pg_notify('order_updates', payload::text);
      RETURN NEW;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to call the function after INSERT or UPDATE
CREATE TRIGGER order_update_trigger
AFTER INSERT OR UPDATE ON "Order"
FOR EACH ROW EXECUTE FUNCTION notify_order_update();
