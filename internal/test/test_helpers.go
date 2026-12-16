package test

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"slices"
	"strings"

	"golang.org/x/net/html"
)

// Holds the details needed to validate page contents
type ElementValidation struct {
	Disabled    bool   `json:"disabled"`
	Hidden      bool   `json:"hidden"`
	Omitted     bool   `json:"omitted"`
	Value       string `json:"value"`
	PresentOnly bool   `json:"presentOnly"`
}

// Stub for the Emailer interface so I can validate emailing in automated
// testing
type EmailMock struct {
	EmailToToken map[string]string
	EmailToSent  map[string]bool
}

// Holds the details needed to make a test user in the database
type UserData struct {
	CreateHousehold bool
	DisplayName     string
	Email           string
	ExternalID      string
	FirstName       string
	HouseholdName   string
	LastName        string
	Type            string
}

const (
	DefaultUserAgent = "test-user-agent"
)

func (em *EmailMock) SendVerificationEmail(ctx context.Context, to []string, code string, getenv func(string) string) error {
	for _, email := range to {

		em.EmailToToken[email] = code
		em.EmailToSent[email] = true

	}

	return nil
}

func checkElement(root html.Node, id string) (html.Node, bool) {

	/*
		If this element has the ID we're looking for, return true.
	*/
	if slices.Contains(root.Attr, html.Attribute{Key: "id", Val: id}) {

		return root, true

	}

	/*
		Do a depth-first search of all this element's children
		to see if any of them match the ID we're looking for.
	*/
	for node := range root.Descendants() {

		if childNode, ok := checkElement(*node, id); ok {

			return childNode, true

		}

	}

	return html.Node{}, false
}

// CleanupDatabase removes the libsql files associated with the database in
// the given (absolute path) file reference.
func CleanupDatabase(targetDB string) error {
	files, err := filepath.Glob(targetDB + "*")
	if err != nil {
		return fmt.Errorf("could not clean up test database %s: %v", targetDB, err)
	}

	for _, filename := range files {
		if err := os.Remove(filename); err != nil {
			return fmt.Errorf("could not clean up test file %s: %v", filename, err)
		}
	}

	return nil
}

// elementDisabled checks to see if the given element has the property or CSS
// class "disabled." Returns true if it does, and false otherwise.
func elementDisabled(node html.Node) bool {

	for _, attr := range node.Attr {

		switch strings.ReplaceAll(attr.Key, " ", "") {

		case "disabled":
			return true

		case "class":
			/* I don't use this class now, but I want to mimic the "hidden" check */
			if strings.Contains(attr.Val, "disabled") {
				return true
			}

		default:
			continue

		}

	}

	/* Elements are enabled by default */
	return false

}

// elementHidden checks to see if the given element has the property or CSS
// class "hidden." Returns true if it does, and false otherwise.
func elementHidden(node html.Node) bool {

	for _, attr := range node.Attr {

		/*
			An element is visible if it does not have the hidden property and does not
			have the "hidden" class. We don't care about any other attribute
		*/
		switch strings.ReplaceAll(attr.Key, " ", "") {

		/* The hidden property means the element is not visible */
		case "hidden":
			return true

		case "class":
			/* The "hidden" class will set the element's display to none */
			if strings.Contains(attr.Val, "hidden") {
				return true
			}

		case "type":
			/* Hidden inputs are not visible on the page */
			if strings.Contains(attr.Val, "hidden") {
				return true
			}

		default:
			continue

		}
	}

	/* Assume the element is visible by default */
	return false
}

func LoadExpectedElements(dirPath string, filename string) (map[string]ElementValidation, error) {
	elementData := map[string]ElementValidation{}
	dataFile, err := filepath.Abs(filepath.Join(dirPath, filename))
	if err != nil {
		return elementData, fmt.Errorf("could not get the full path for the expected elements file: %v", err)
	}

	jsonFile, err := os.Open(dataFile)
	if err != nil {
		return elementData, fmt.Errorf("could not open the expected elements file: %v", err)
	}
	defer func() {
		_ = jsonFile.Close()
	}()

	jsonBytes, err := io.ReadAll(jsonFile)
	if err != nil {
		return elementData, nil
	}

	err = json.Unmarshal(jsonBytes, &elementData)
	if err != nil {
		return map[string]ElementValidation{}, fmt.Errorf("could not convert json to element verification map: %v", err)
	}

	return elementData, nil
}

// ValidatePage goes through the mapping of elements to validation details and
// confirms that the given HTML has the expected elements with the given
// properties.
func ValidatePage(page *html.Node, elements map[string]ElementValidation) error {

	for id, validationInfo := range elements {

		pageElem, ok := checkElement(*page, id)
		elemValue := elementData(pageElem)

		switch {

		/*
			ok => Whether or not we found the element on the page.
			validationInfo.Omitted => Whether or not it should be on the page

			These 2 should never equal
		*/
		case ok == validationInfo.Omitted:
			return fmt.Errorf("expected element %v to be present on the page: %v, but was: %v", id, !validationInfo.Omitted, ok)

		case validationInfo.Hidden != elementHidden(pageElem):
			return fmt.Errorf("expected element %v to have a hidden value of %v, but it didn't", id, validationInfo.Hidden)

		case validationInfo.Disabled != elementDisabled(pageElem):
			return fmt.Errorf("expected element %v to have a disabled value of %v, but it didn't", id, validationInfo.Disabled)

		case validationInfo.PresentOnly && elemValue == "":
			return fmt.Errorf("expected element %v to have a value and it did not", id)

		case !validationInfo.PresentOnly && elemValue != validationInfo.Value:
			return fmt.Errorf("expected element %v to have a value of %v, but it was %v", id, validationInfo.Value, elemValue)

		default:
			continue

		}

	}

	return nil
}

func elementData(pageElem html.Node) string {

	/*
		Prioritize the value attribute first. Then element body.
	*/
	for _, attr := range pageElem.Attr {

		if attr.Key == "value" && attr.Val != "" {

			return attr.Val

		} else if pageElem.Data == "a" && attr.Key == "href" {

			/* The "value" of a URL is where it's linking to */
			return attr.Val

		}

	}

	/*
		Don't return on an empty value attribute value -
		try element body next. (Cleaning up newlines and whitespace first)
	*/
	if pageElem.FirstChild != nil {

		childData := strings.ReplaceAll(pageElem.FirstChild.Data, "\r", "")
		childData = strings.ReplaceAll(childData, "\n", "")
		childData = strings.TrimSpace(childData)
		return childData

	}

	return ""
}
