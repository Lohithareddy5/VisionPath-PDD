class ExplorePage {
    get searchInput() {
        return $('android.widget.EditText');
    }

    get quickFilterHome() {
        return $("//android.widget.TextView[@text='Home']");
    }

    get mapOverlay() {
        return $('android.view.View');
    }

    async enterDestination(destination: string) {
        const input = await this.searchInput;
        await input.waitForDisplayed();
        await input.click();
        await input.setValue(destination);
    }
}

export default new ExplorePage();
