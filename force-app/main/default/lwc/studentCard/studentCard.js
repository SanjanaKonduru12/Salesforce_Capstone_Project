import { LightningElement, api } from 'lwc';

export default class StudentCard extends LightningElement {
    @api student = {};
    @api selected = false;

    get isChecked() {
        return Boolean(this.selected || (this.student && this.student.isShortlisted));
    }

    get formattedCgpa() {
        const val = this.student && this.student.cgpa != null ? Number(this.student.cgpa) : 0;
        return val.toFixed(2);
    }

    get cgpaBadgeClass() {
        const cgpa = this.student && this.student.cgpa != null ? Number(this.student.cgpa) : 0;
        if (cgpa >= 8.0) {
            return 'cgpa-badge badge-green';
        }
        if (cgpa >= 6.5) {
            return 'cgpa-badge badge-amber';
        }
        return 'cgpa-badge badge-grey';
    }

    handleCheckboxChange(event) {
        const isSelected = event.target.checked;
        this.dispatchEvent(
            new CustomEvent('selectstudent', {
                detail: {
                    contactId: this.student.contactId,
                    selected: isSelected
                }
            })
        );
    }
}