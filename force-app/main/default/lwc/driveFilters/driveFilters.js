import { LightningElement, wire } from 'lwc';
import { publish, MessageContext } from 'lightning/messageService';
import DRIVE_FILTER_CHANNEL from '@salesforce/messageChannel/DriveFilterChannel__c';
import getProgrammes from '@salesforce/apex/DriveBoardController.getProgrammes';

export default class DriveFilters extends LightningElement {
    selectedProgrammeId = 'ALL';
    minCgpa = null;
    programmeOptions = [{ label: 'All Programmes', value: 'ALL' }];

    @wire(MessageContext)
    messageContext;

    @wire(getProgrammes)
    wiredProgrammes({ data, error }) {
        if (data) {
            const loaded = data.map((prog) => ({
                label: prog.Programme_Code__c
                    ? `${prog.Name} (${prog.Programme_Code__c})`
                    : prog.Name,
                value: prog.Id
            }));
            this.programmeOptions = [{ label: 'All Programmes', value: 'ALL' }, ...loaded];
        } else if (error) {
            this.programmeOptions = [{ label: 'All Programmes', value: 'ALL' }];
        }
    }

    handleProgrammeChange(event) {
        this.selectedProgrammeId = event.detail.value;
    }

    handleCgpaChange(event) {
        this.minCgpa = event.detail.value;
    }

    handleApplyFilters() {
        publish(this.messageContext, DRIVE_FILTER_CHANNEL, {
            programmeId: this.selectedProgrammeId || 'ALL',
            minCgpa: this.minCgpa !== '' && this.minCgpa != null ? Number(this.minCgpa) : 0
        });
    }

    handleResetFilters() {
        this.selectedProgrammeId = 'ALL';
        this.minCgpa = null;
        publish(this.messageContext, DRIVE_FILTER_CHANNEL, {
            programmeId: 'ALL',
            minCgpa: 0
        });
    }
}