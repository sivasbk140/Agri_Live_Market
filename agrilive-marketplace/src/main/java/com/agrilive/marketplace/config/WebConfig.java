package com.agrilive.marketplace.config;

import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.InitBinder;

/**
 * Converts empty request parameters to null so optional UUID / BigDecimal fields
 * in @ModelAttribute DTOs don't cause type-conversion 500 errors.
 */
@ControllerAdvice
public class WebConfig {

    @InitBinder
    public void initBinder(WebDataBinder binder) {
        binder.registerCustomEditor(String.class,
                new org.springframework.beans.propertyeditors.StringTrimmerEditor(true));
    }
}
