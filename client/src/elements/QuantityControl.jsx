function QuantityControl({ name, quantity, onDecrease, onIncrease, max, disabled }) {
  return (
    <div className="qty" role="group" aria-label={`${name} quantity`}>
      <button type="button" onClick={onDecrease} disabled={disabled} aria-label={`Decrease ${name}`}>
        -
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        type="button"
        onClick={onIncrease}
        disabled={disabled || quantity >= max}
        aria-label={`Increase ${name}`}
      >
        +
      </button>
    </div>
  );
}

export default QuantityControl;
