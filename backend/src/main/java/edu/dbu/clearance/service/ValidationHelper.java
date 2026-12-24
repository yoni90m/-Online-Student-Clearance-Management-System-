package edu.dbu.clearance.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.regex.Pattern;

/**
 * Centralized input validation rules for DBU Student Clearance Management System.
 */
public final class ValidationHelper {

    private static final Pattern DBU_ID_PATTERN = Pattern.compile("^DBU\\d{6,8}$");
    private static final Pattern PERSON_NAME_PATTERN = Pattern.compile("^[\\p{L}][\\p{L}\\s'.-]{1,79}$");
    private static final Pattern PERSON_NAME_WITH_TITLE_PATTERN = Pattern.compile("^[\\p{L}][\\p{L}\\s'./-]{1,149}$");
    private static final Pattern HAS_TWO_LETTERS_PATTERN = Pattern.compile(".*\\p{L}.*\\p{L}.*");
    private static final Pattern LETTERS_ONLY_TEXT_PATTERN = Pattern.compile("^[\\p{L}][\\p{L}\\s&().,'/-]{1,179}$");
    private static final Pattern TEXT_NAME_PATTERN = Pattern.compile("^[\\p{L}0-9][\\p{L}0-9\\s&().,'/-]{1,179}$");
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^(?=.*[A-Za-z])[A-Za-z0-9._-]{3,50}$");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PHONE_CHAR_PATTERN = Pattern.compile("^\\+?[0-9\\s()-]{9,20}$");
    private static final Pattern CODE_PATTERN = Pattern.compile("^[A-Z0-9-]{2,60}$");

    private ValidationHelper() {
    }

    public static String normalizeAndValidateDbuId(String rawId, String fieldLabel) {
        String label = fieldLabel != null ? fieldLabel : "DBU ID";
        String id = rawId == null ? "" : rawId.trim().toUpperCase();
        if (id.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, label + " is required.");
        }
        if (!DBU_ID_PATTERN.matcher(id).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    label + " must start with DBU followed by 6 to 8 digits (e.g., DBU1501580)."
            );
        }
        return id;
    }

    public static String validatePersonName(String rawName, String fieldLabel, boolean allowTitle) {
        String label = fieldLabel != null ? fieldLabel : "Name";
        String name = rawName == null ? "" : rawName.trim();
        if (name.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, label + " is required.");
        }
        Pattern pattern = allowTitle ? PERSON_NAME_WITH_TITLE_PATTERN : PERSON_NAME_PATTERN;
        if (!pattern.matcher(name).matches() || !HAS_TWO_LETTERS_PATTERN.matcher(name).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    label + " must contain alphabetic letters only (no numbers or invalid symbols)."
            );
        }
        return name;
    }

    public static String validateLettersOnlyText(String rawText, String fieldLabel, int minLen, int maxLen) {
        String label = fieldLabel != null ? fieldLabel : "Name";
        String text = rawText == null ? "" : rawText.trim();
        if (text.length() < minLen || codeOutOfBounds(text, maxLen)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    label + " must be between " + minLen + " and " + maxLen + " characters."
            );
        }
        if (!LETTERS_ONLY_TEXT_PATTERN.matcher(text).matches() || !HAS_TWO_LETTERS_PATTERN.matcher(text).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    label + " must contain alphabetic letters only (numbers are not allowed)."
            );
        }
        return text;
    }

    private static boolean codeOutOfBounds(String text, int maxLen) {
        return text.length() > maxLen;
    }

    public static String validateTextName(String rawText, String fieldLabel, int minLen, int maxLen) {
        String label = fieldLabel != null ? fieldLabel : "Value";
        String text = rawText == null ? "" : rawText.trim();
        if (text.length() < minLen || text.length() > maxLen) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    label + " must be between " + minLen + " and " + maxLen + " characters."
            );
        }
        if (!TEXT_NAME_PATTERN.matcher(text).matches() || !HAS_TWO_LETTERS_PATTERN.matcher(text).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    label + " must be a valid text string containing letters (not numbers or symbols only)."
            );
        }
        return text;
    }

    public static String validateUsername(String rawUsername) {
        String username = rawUsername == null ? "" : rawUsername.trim().toLowerCase();
        if (!USERNAME_PATTERN.matcher(username).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Username must be 3-50 characters, include letters, and use only letters, digits, '.', '_', or '-'."
            );
        }
        return username;
    }

    public static String validateEmail(String rawEmail) {
        String email = rawEmail == null ? "" : rawEmail.trim();
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid email address.");
        }
        return email;
    }

    public static String validatePhone(String rawPhone) {
        String phone = rawPhone == null ? "" : rawPhone.trim();
        String digits = phone.replaceAll("\\D", "");
        if (!PHONE_CHAR_PATTERN.matcher(phone).matches() || digits.length() < 9 || digits.length() > 15) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Phone number must contain 9 to 15 digits (e.g., +251 91 234 5678)."
            );
        }
        return phone;
    }

    public static String validateCode(String rawCode, String fieldLabel, int maxLen) {
        String label = fieldLabel != null ? fieldLabel : "Code";
        String code = rawCode == null ? "" : rawCode.trim().toUpperCase();
        if (code.length() < 2 || code.length() > maxLen || !CODE_PATTERN.matcher(code).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    label + " must be 2-" + maxLen + " uppercase letters, digits, or hyphens (e.g., LIB or LIB-BK-104)."
            );
        }
        return code;
    }

    public static String validatePassword(String rawPassword) {
        String pwd = rawPassword == null ? "" : rawPassword.trim();
        if (pwd.length() < 6) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters.");
        }
        return pwd;
    }
}
