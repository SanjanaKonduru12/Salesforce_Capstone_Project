import { LightningElement, api, wire, track } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import {
    subscribe,
    unsubscribe,
    MessageContext
} from 'lightning/messageService';
import DRIVE_FILTER_CHANNEL from '@salesforce/messageChannel/DriveFilterChannel__c';
import getEligibleStudents from '@salesforce/apex/DriveBoardController.getEligibleStudents';
import shortlistStudents from '@salesforce/apex/DriveBoardController.shortlistStudents';

export default class DriveBoard extends LightningElement {
    @api recordId;

    @track allStudents = [];
    @track selectedIds = new Set();

    wiredStudentsResult;
    isLoading = true;
    isSaving = false;
    errorMessage;

    filterProgrammeId = 'ALL';
    filterMinCgpa = 0;
    subscription = null;

    @wire(MessageContext)
    messageContext;

    @wire(getEligibleStudents, { driveId: '$recordId' })
    wiredStudents(result) {
        this.wiredStudentsResult = result;
        const { data, error } = result;
        this.isLoading = false;

        if (data) {
            this.allStudents = data;
            this.errorMessage = undefined;
            // Remove any already-shortlisted IDs from pending selection
            const refreshedSelection = new Set();
            data.forEach((stu) => {
                if (!stu.isShortlisted && this.selectedIds.has(stu.contactId)) {
                    refreshedSelection.add(stu.contactId);
                }
            });
            this.selectedIds = refreshedSelection;
        } else if (error) {
            this.allStudents = [];
            this.errorMessage = this.reduceError(error);
        }
    }

    connectedCallback() {
        this.subscribeToFilterChannel();
    }

    disconnectedCallback() {
        if (this.subscription) {
            unsubscribe(this.subscription);
            this.subscription = null;
        }
    }

    subscribeToFilterChannel() {
        if (this.subscription) {
            return;
        }
        this.subscription = subscribe(
            this.messageContext,
            DRIVE_FILTER_CHANNEL,
            (message) => this.handleFilterMessage(message)
        );
    }

    handleFilterMessage(message) {
        if (!message) {
            return;
        }
        this.filterProgrammeId = message.programmeId || 'ALL';
        this.filterMinCgpa =
            message.minCgpa != null && message.minCgpa !== ''
                ? Number(message.minCgpa)
                : 0;
    }

    handleClearFilter() {
        this.filterProgrammeId = 'ALL';
        this.filterMinCgpa = 0;
    }

    get hasActiveFilter() {
        return this.filterProgrammeId !== 'ALL' || this.filterMinCgpa > 0;
    }

    get activeFilterSummary() {
        const parts = [];
        if (this.filterProgrammeId !== 'ALL') {
            parts.push('Programme filter applied');
        }
        if (this.filterMinCgpa > 0) {
            parts.push(`Min CGPA ≥ ${this.filterMinCgpa}`);
        }
        return `Active Filters: ${parts.join(' | ')}`;
    }

    get filteredStudents() {
        return this.allStudents.filter((stu) => {
            const matchesProgramme =
                this.filterProgrammeId === 'ALL' ||
                stu.programmeId === this.filterProgrammeId;
            const matchesCgpa = Number(stu.cgpa || 0) >= this.filterMinCgpa;
            return matchesProgramme && matchesCgpa;
        });
    }

    get studentRows() {
        return this.filteredStudents.map((stu) => ({
            student: stu,
            isSelected: this.selectedIds.has(stu.contactId)
        }));
    }

    get isEmpty() {
        return !this.isLoading && !this.errorMessage && this.filteredStudents.length === 0;
    }

    get shortlistButtonLabel() {
        const count = this.selectedIds.size;
        return count > 0 ? `Shortlist Selected (${count})` : 'Shortlist Selected';
    }

    get isShortlistDisabled() {
        return this.isSaving || this.selectedIds.size === 0;
    }

    handleStudentSelect(event) {
        const { contactId, selected } = event.detail;
        const updated = new Set(this.selectedIds);
        if (selected) {
            updated.add(contactId);
        } else {
            updated.delete(contactId);
        }
        this.selectedIds = updated;
    }

    async handleShortlistSelected() {
        if (this.selectedIds.size === 0) {
            return;
        }

        this.isSaving = true;
        this.isLoading = true;
        try {
            const idsToShortlist = Array.from(this.selectedIds);
            const count = await shortlistStudents({
                driveId: this.recordId,
                studentIds: idsToShortlist
            });

            this.selectedIds = new Set();
            await refreshApex(this.wiredStudentsResult);

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Students Shortlisted',
                    message: `${count} student(s) successfully shortlisted for this placement drive.`,
                    variant: 'success'
                })
            );
        } catch (error) {
            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Shortlisting Failed',
                    message: this.reduceError(error),
                    variant: 'error'
                })
            );
        } finally {
            this.isSaving = false;
            this.isLoading = false;
        }
    }

    reduceError(error) {
        if (!error) {
            return 'Unknown error loading eligible students.';
        }
        if (Array.isArray(error.body)) {
            return error.body.map((e) => e.message).join(', ');
        }
        if (error.body && typeof error.body.message === 'string') {
            return error.body.message;
        }
        return error.message || 'An unexpected error occurred.';
    }
}