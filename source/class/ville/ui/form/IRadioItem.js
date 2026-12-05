/**
 * Interface for radio-selectable items (`RadioButton`, `TabButton`,
 * `toolbar.RadioButton`, `menu.RadioButton`) managed by `ville.ui.form.RadioGroup`.
 */
qx.Interface.define("ville.ui.form.IRadioItem", {
  events: {
    /** Fired when the item was checked or unchecked */
    changeValue: "qx.event.type.Data"
  },

  members: {
    /**
     * Set whether the item is checked
     *
     * @param value {Boolean} whether the item should be checked
     */
    setValue(value) {},

    /**
     * Get whether the item is checked
     *
     * @return {Boolean} whether the item is checked
     */
    getValue() {},

    /**
     * Set the radiogroup, which manages this item
     *
     * @param value {ville.ui.form.RadioGroup|null} The radiogroup managing the item.
     */
    setGroup(value) {
      if (value !== null) {
        this.assertInstance(value, ville.ui.form.RadioGroup);
      }
    },

    /**
     * Get the radiogroup, which manages this item
     *
     * @return {ville.ui.form.RadioGroup|null} The radiogroup managing the item.
     */
    getGroup() {}
  }
});
